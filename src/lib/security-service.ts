import { db } from "@/db";
import {
  guilds,
  guildSettings,
  securitySettings,
  antiNukeSettings,
  antiRaidSettings,
  antiSpamSettings,
  autoModRules,
  moderationCases,
  warnings,
  whitelists,
  verificationConfigs,
  securityLogs,
  botStatusMetrics,
} from "@/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { seedDatabase } from "@/db/seed";

// Ensure database has default data
let dbInitialized = false;
export async function ensureDbInitialized() {
  if (!dbInitialized) {
    try {
      await seedDatabase();
      dbInitialized = true;
    } catch (err) {
      console.error("Failed to seed database automatically:", err);
    }
  }
}

export interface SecurityEventPayload {
  guildId: string;
  eventType: "anti_nuke" | "anti_raid" | "anti_spam" | "automod" | "moderation" | "lockdown" | "verification" | "whitelist_change" | "settings_change";
  severity: "info" | "warning" | "dangerous" | "critical";
  userId?: string;
  userTag?: string;
  action: string;
  targetId?: string;
  targetName?: string;
  reason?: string;
  details?: Record<string, any>;
}

// Log a security event to the database
export async function createSecurityLog(payload: SecurityEventPayload) {
  await ensureDbInitialized();
  const [log] = await db
    .insert(securityLogs)
    .values({
      guildId: payload.guildId,
      eventType: payload.eventType,
      severity: payload.severity,
      userId: payload.userId || "77_SYSTEM",
      userTag: payload.userTag || "/77 Security Engine",
      action: payload.action,
      targetId: payload.targetId || null,
      targetName: payload.targetName || null,
      reason: payload.reason || "System policy enforcement",
      details: payload.details || {},
    })
    .returning();
  return log;
}

// Check if a user/role/bot is whitelisted for a guild
export async function isWhitelisted(guildId: string, targetId: string, actionType: string = "all"): Promise<boolean> {
  await ensureDbInitialized();
  const list = await db
    .select()
    .from(whitelists)
    .where(and(eq(whitelists.guildId, guildId), eq(whitelists.targetId, targetId)));

  if (list.length === 0) return false;

  const userWhitelist = list[0];
  const protectedActions = (userWhitelist.protectedActions as string[]) || [];
  return protectedActions.includes("all") || protectedActions.includes(actionType);
}

// Execute Moderation Case
export async function executeModerationCase({
  guildId,
  actionType,
  targetId,
  targetTag,
  targetAvatar,
  moderatorId,
  moderatorTag,
  reason,
  durationMinutes = 0,
}: {
  guildId: string;
  actionType: "warn" | "timeout" | "kick" | "ban" | "unban" | "softban" | "purge" | "lock" | "unlock" | "slowmode";
  targetId: string;
  targetTag: string;
  targetAvatar?: string;
  moderatorId: string;
  moderatorTag: string;
  reason: string;
  durationMinutes?: number;
}) {
  await ensureDbInitialized();

  // Get current case count for guild
  const existingCases = await db
    .select()
    .from(moderationCases)
    .where(eq(moderationCases.guildId, guildId));
  const caseNumber = existingCases.length + 1;

  const [newCase] = await db
    .insert(moderationCases)
    .values({
      guildId,
      caseNumber,
      actionType,
      targetId,
      targetTag,
      targetAvatar: targetAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${targetId}`,
      moderatorId,
      moderatorTag,
      reason,
      durationMinutes,
      active: true,
    })
    .returning();

  if (actionType === "warn") {
    await db.insert(warnings).values({
      guildId,
      userId: targetId,
      userTag: targetTag,
      moderatorId,
      moderatorTag,
      reason,
    });
  }

  // Create audit security log
  await createSecurityLog({
    guildId,
    eventType: "moderation",
    severity: actionType === "ban" || actionType === "kick" ? "dangerous" : "info",
    userId: moderatorId,
    userTag: moderatorTag,
    action: `MOD_CASE #${caseNumber}: ${actionType.toUpperCase()}`,
    targetId,
    targetName: targetTag,
    reason,
    details: { caseNumber, durationMinutes, actionType },
  });

  return newCase;
}

// Emergency Lockdown Trigger
export async function toggleServerLockdown(guildId: string, isLockdown: boolean, activatedBy: string) {
  await ensureDbInitialized();

  await db
    .update(securitySettings)
    .set({ isLockdown, updatedAt: new Date() })
    .where(eq(securitySettings.guildId, guildId));

  await createSecurityLog({
    guildId,
    eventType: "lockdown",
    severity: isLockdown ? "critical" : "info",
    userId: activatedBy,
    userTag: "Administrator",
    action: isLockdown ? "EMERGENCY LOCKDOWN ACTIVATED" : "EMERGENCY LOCKDOWN LIFTED",
    reason: isLockdown ? "Administrator triggered emergency server lockdown" : "Administrator cleared emergency server lockdown",
    details: { activatedBy, timestamp: new Date().toISOString() },
  });

  return { success: true, isLockdown };
}

// AutoMod message scanner simulator/engine
export async function scanMessageAutoMod(guildId: string, userId: string, userTag: string, content: string, channelId: string) {
  await ensureDbInitialized();

  // Check if whitelisted
  if (await isWhitelisted(guildId, userId, "automod")) {
    return { passed: true, reason: "whitelisted" };
  }

  // Fetch security flags
  const [sec] = await db
    .select()
    .from(securitySettings)
    .where(eq(securitySettings.guildId, guildId));

  if (!sec || !sec.autoModEnabled) {
    return { passed: true, reason: "automod_disabled" };
  }

  // Fetch Anti-Spam settings
  const [spam] = await db
    .select()
    .from(antiSpamSettings)
    .where(eq(antiSpamSettings.guildId, guildId));

  if (spam) {
    // Check Discord invite filter
    if (spam.blockInvites && /(discord\.gg|discord\.com\/invite)\/[a-zA-Z0-9]+/i.test(content)) {
      await createSecurityLog({
        guildId,
        eventType: "anti_spam",
        severity: "warning",
        userId,
        userTag,
        action: "INVITE LINK BLOCKED",
        targetId: channelId,
        targetName: `#channel-${channelId}`,
        reason: "Unauthorized Discord invite link posted",
        details: { content },
      });
      return { passed: false, rule: "block_invites", action: spam.spamAction, message: "Discord invite links are blocked on this server." };
    }

    // Check caps percentage
    const capsCount = (content.match(/[A-Z]/g) || []).length;
    const totalLetters = (content.match(/[a-zA-Z]/g) || []).length;
    if (totalLetters > 8 && (capsCount / totalLetters) * 100 > spam.maxCapsPercentage) {
      await createSecurityLog({
        guildId,
        eventType: "anti_spam",
        severity: "info",
        userId,
        userTag,
        action: "EXCESSIVE CAPS FILTERED",
        targetId: channelId,
        targetName: `#channel-${channelId}`,
        reason: `Excessive capitalization (${Math.round((capsCount / totalLetters) * 100)}%)`,
        details: { content },
      });
      return { passed: false, rule: "excessive_caps", action: "delete", message: "Please refrain from using excessive CAPS." };
    }
  }

  // Fetch AutoMod rules
  const rules = await db
    .select()
    .from(autoModRules)
    .where(and(eq(autoModRules.guildId, guildId), eq(autoModRules.enabled, true)));

  for (const rule of rules) {
    if (rule.ruleType === "bad_words") {
      const customWords = (rule.customWords as string[]) || [];
      for (const word of customWords) {
        if (content.toLowerCase().includes(word.toLowerCase())) {
          await createSecurityLog({
            guildId,
            eventType: "automod",
            severity: "warning",
            userId,
            userTag,
            action: `AUTOMOD VIOLATION: ${rule.name}`,
            targetId: channelId,
            targetName: `#channel-${channelId}`,
            reason: `Matched blacklisted phrase '${word}'`,
            details: { word, ruleId: rule.id },
          });
          return { passed: false, rule: rule.name, action: rule.action, message: `Your message violated rule: ${rule.name}` };
        }
      }
    }
  }

  return { passed: true };
}
