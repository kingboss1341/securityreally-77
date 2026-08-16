import { db } from "@/db";
import {
  guilds,
  guildSettings,
  securitySettings,
  antiNukeSettings,
  antiRaidSettings,
  antiSpamSettings,
  verificationConfigs,
} from "@/db/schema";
import { isManagedGuild } from "@/lib/guild-scope";

interface GuildIdentity {
  id: string;
  name: string;
  ownerId: string;
  icon?: string | null;
}

/**
 * Creates safe baseline protection records for an authorized guild.
 * Every insert is idempotent, so it is safe to call at bot startup and API access.
 */
export async function ensureGuildConfiguration(guild: GuildIdentity) {
  if (!isManagedGuild(guild.id)) return false;

  await db
    .insert(guilds)
    .values({
      id: guild.id,
      name: guild.name,
      icon: guild.icon || null,
      ownerId: guild.ownerId,
      isBotPresent: true,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: guilds.id,
      set: {
        name: guild.name,
        icon: guild.icon || null,
        ownerId: guild.ownerId,
        isBotPresent: true,
        updatedAt: new Date(),
      },
    });

  await db
    .insert(guildSettings)
    .values({ guildId: guild.id })
    .onConflictDoNothing();

  await db
    .insert(securitySettings)
    .values({
      guildId: guild.id,
      antiNukeEnabled: true,
      antiRaidEnabled: true,
      antiSpamEnabled: true,
      antiWebhookEnabled: true,
      antiBotEnabled: true,
      autoModEnabled: true,
      verificationEnabled: true,
      isLockdown: false,
    })
    .onConflictDoNothing();

  await db
    .insert(antiNukeSettings)
    .values({
      guildId: guild.id,
      maxChannelDeletions: 1,
      maxChannelCreations: 5,
      maxRoleDeletions: 1,
      maxRoleCreations: 5,
      maxWebhookCreations: 1,
      maxBans: 2,
      maxKicks: 2,
      timeWindowSeconds: 10,
      actionOnTrigger: "ban",
      botAddAction: "kick",
      notifyOwner: true,
    })
    .onConflictDoNothing();

  await db
    .insert(antiRaidSettings)
    .values({
      guildId: guild.id,
      maxJoinsPerWindow: 5,
      joinWindowSeconds: 10,
      minAccountAgeDays: 3,
      suspiciousAccountHandling: "verification",
      raidAction: "lockdown",
      autoLockdownOnRaid: true,
    })
    .onConflictDoNothing();

  await db
    .insert(antiSpamSettings)
    .values({
      guildId: guild.id,
      maxMessagesPerWindow: 5,
      spamWindowSeconds: 5,
      maxMentions: 5,
      maxEmojis: 10,
      maxCapsPercentage: 70,
      blockInvites: true,
      blockLinks: false,
      spamAction: "timeout",
    })
    .onConflictDoNothing();

  await db
    .insert(verificationConfigs)
    .values({
      guildId: guild.id,
      minAccountAgeDays: 3,
      requireCaptcha: false,
    })
    .onConflictDoNothing();

  return true;
}
