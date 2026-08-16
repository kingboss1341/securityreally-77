import {
  ActivityType,
  AuditLogEvent,
  ChannelType,
  Client,
  EmbedBuilder,
  GatewayIntentBits,
  Guild,
  GuildMember,
  Partials,
  PermissionFlagsBits,
  PermissionsBitField,
  SlashCommandBuilder,
} from "discord.js";
import { db } from "@/db";
import {
  antiNukeSettings,
  antiRaidSettings,
  antiSpamSettings,
  guildSettings,
  securitySettings,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureGuildConfiguration } from "@/lib/guild-configuration";
import { isManagedGuild, MANAGED_GUILD_IDS } from "@/lib/guild-scope";
import {
  createSecurityLog,
  executeModerationCase,
  isWhitelisted,
  scanMessageAutoMod,
  toggleServerLockdown,
} from "./security-service";

type NukeAction =
  | "channelDelete"
  | "channelCreate"
  | "roleDelete"
  | "roleCreate"
  | "roleUpdate"
  | "webhookCreate"
  | "webhookDelete"
  | "ban"
  | "kick"
  | "botAdd"
  | "guildUpdate";

type EnforcementAction = "delete" | "warn" | "timeout" | "kick" | "ban" | "revoke_roles" | "lockdown" | "verification";

interface RecentAction {
  timestamps: number[];
}

interface AuditActor {
  id: string;
  tag: string;
}

const actionWindows = new Map<string, RecentAction>();
const joinWindows = new Map<string, number[]>();
const messageWindows = new Map<string, { timestamps: number[]; recentMessages: string[] }>();
const auditDelayMs = 750;
const dangerousPermissions = new PermissionsBitField([
  PermissionFlagsBits.Administrator,
  PermissionFlagsBits.ManageGuild,
  PermissionFlagsBits.ManageChannels,
  PermissionFlagsBits.ManageRoles,
  PermissionFlagsBits.ManageWebhooks,
  PermissionFlagsBits.BanMembers,
  PermissionFlagsBits.KickMembers,
]);

const slashCommands = [
  new SlashCommandBuilder().setName("help").setDescription("Show /77 SECURITY commands"),
  new SlashCommandBuilder().setName("status").setDescription("Show live bot status"),
  new SlashCommandBuilder()
    .setName("lockdown")
    .setDescription("Activate or lift emergency lockdown")
    .addBooleanOption((option) => option.setName("activate").setDescription("True to activate, false to lift").setRequired(true)),
  new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Issue a logged warning")
    .addUserOption((option) => option.setName("user").setDescription("Member to warn").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for warning").setRequired(true)),
  new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Timeout a member")
    .addUserOption((option) => option.setName("user").setDescription("Member to timeout").setRequired(true))
    .addIntegerOption((option) => option.setName("minutes").setDescription("Timeout length: 1–40320 min").setRequired(true).setMinValue(1).setMaxValue(40320))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for timeout").setRequired(true)),
  new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member")
    .addUserOption((option) => option.setName("user").setDescription("Member to kick").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for kick").setRequired(true)),
  new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member")
    .addUserOption((option) => option.setName("user").setDescription("Member to ban").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for ban").setRequired(true)),
  new SlashCommandBuilder()
    .setName("purge")
    .setDescription("Delete recent messages from this channel")
    .addIntegerOption((option) => option.setName("amount").setDescription("Messages: 1–100").setRequired(true).setMinValue(1).setMaxValue(100)),
].map((command) => command.toJSON());

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function actionLabel(action: NukeAction) {
  const labels: Record<NukeAction, string> = {
    channelDelete: "channel deletions",
    channelCreate: "channel creations",
    roleDelete: "role deletions",
    roleCreate: "role creations",
    roleUpdate: "dangerous role permission changes",
    webhookCreate: "webhook creations",
    webhookDelete: "webhook deletions",
    ban: "member bans",
    kick: "member kicks",
    botAdd: "unauthorized bot additions",
    guildUpdate: "server security setting changes",
  };
  return labels[action];
}

export class SecurityBotClient {
  private client: Client | null = null;
  private isConnecting = false;
  private isReady = false;
  private startTime = Date.now();

  constructor() {
    this.initClient();
  }

  private initClient() {
    const token = process.env.DISCORD_BOT_TOKEN;
    if (!token || token.trim() === "" || token.includes("your_discord_bot_token")) {
      console.log("[77 SECURITY BOT] DISCORD_BOT_TOKEN is missing. Bot enforcement is disabled until a valid token is configured.");
      return;
    }

    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildBans,
        GatewayIntentBits.GuildWebhooks,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
      ],
      partials: [Partials.Channel, Partials.GuildMember, Partials.Message, Partials.User],
    });

    this.registerEvents();
    this.loginBot(token);
  }

  private registerEvents() {
    if (!this.client) return;

    this.client.once("ready", async () => {
      this.isReady = true;
      console.log(`[77 SECURITY BOT] Logged in as ${this.client?.user?.tag}. Authorized guild scope: ${MANAGED_GUILD_IDS.join(", ")}`);
      this.client?.user?.setPresence({
        activities: [{ name: "/77 SECURITY • Anti-Nuke Active", type: ActivityType.Watching }],
        status: "online",
      });
      await this.syncAuthorizedGuilds();
      await this.registerGuildCommands();
    });

    this.client.on("guildCreate", async (guild) => {
      if (!isManagedGuild(guild.id)) {
        console.warn(`[77 SECURITY BOT] Left unauthorized guild: ${guild.name} (${guild.id}).`);
        await guild.leave().catch((error) => console.error("Unable to leave unauthorized guild:", error));
        return;
      }
      await this.configureGuild(guild);
    });

    this.client.on("guildDelete", async (guild) => {
      if (!isManagedGuild(guild.id)) return;
      console.warn(`[77 SECURITY BOT] Removed from authorized guild: ${guild.name} (${guild.id}).`);
    });

    this.client.on("guildMemberAdd", async (member) => {
      if (!isManagedGuild(member.guild.id)) return;
      await this.handleMemberAdd(member);
    });

    this.client.on("channelDelete", async (channel) => {
      if ("guild" in channel && channel.guild && isManagedGuild(channel.guild.id)) {
        await this.handleNukeAction(channel.guild, "channelDelete", channel.id, `#${channel.name || "deleted-channel"}`);
      }
    });

    this.client.on("channelCreate", async (channel) => {
      if ("guild" in channel && channel.guild && isManagedGuild(channel.guild.id)) {
        await this.handleNukeAction(channel.guild, "channelCreate", channel.id, `#${channel.name || "new-channel"}`);
      }
    });

    this.client.on("roleDelete", async (role) => {
      if (isManagedGuild(role.guild.id)) {
        await this.handleNukeAction(role.guild, "roleDelete", role.id, `@${role.name}`);
      }
    });

    this.client.on("roleCreate", async (role) => {
      if (isManagedGuild(role.guild.id)) {
        await this.handleNukeAction(role.guild, "roleCreate", role.id, `@${role.name}`);
      }
    });

    this.client.on("roleUpdate", async (_oldRole, newRole) => {
      if (!isManagedGuild(newRole.guild.id)) return;
      await this.handleNukeAction(newRole.guild, "roleUpdate", newRole.id, `@${newRole.name}`);
    });

    this.client.on("guildUpdate", async (_oldGuild, newGuild) => {
      if (!isManagedGuild(newGuild.id)) return;
      await this.handleNukeAction(newGuild, "guildUpdate", newGuild.id, newGuild.name);
    });

    this.client.on("webhooksUpdate", async (channel) => {
      if (!isManagedGuild(channel.guild.id)) return;
      await this.handleWebhookUpdate(channel.guild, channel.id, `#${channel.name}`);
    });

    this.client.on("guildBanAdd", async (ban) => {
      if (!isManagedGuild(ban.guild.id)) return;
      await this.handleNukeAction(ban.guild, "ban", ban.user.id, ban.user.tag);
    });

    this.client.on("guildMemberRemove", async (member) => {
      if (!isManagedGuild(member.guild.id)) return;
      await this.handleNukeAction(member.guild, "kick", member.id, member.user.tag);
    });

    this.client.on("messageCreate", async (message) => {
      if (!message.guild || message.author.bot || !isManagedGuild(message.guild.id)) return;
      await this.handleMessageSpamAndAutoMod(message);
    });

    this.client.on("interactionCreate", async (interaction) => {
      if (!interaction.isChatInputCommand() || !interaction.guild || !isManagedGuild(interaction.guild.id)) return;
      await this.handleSlashCommand(interaction);
    });

    this.client.on("shardDisconnect", (event) => console.warn(`[77 SECURITY BOT] Discord shard disconnected (code ${event.code}). Reconnect is managed by discord.js.`));
    this.client.on("shardReconnecting", () => console.log("[77 SECURITY BOT] Reconnecting Discord shard..."));
    this.client.on("error", (error) => console.error("[77 SECURITY BOT] Discord client error:", error));
  }

  private async configureGuild(guild: Guild) {
    await ensureGuildConfiguration({
      id: guild.id,
      name: guild.name,
      ownerId: guild.ownerId,
      icon: guild.iconURL() || null,
    });
    const logChannelId = await this.ensureSecurityLogChannel(guild);
    await this.validateGuildPermissions(guild);
    if (logChannelId) {
      await this.sendSecurityEmbed(
        guild,
        "SECURITY LOG CHANNEL READY",
        "info",
        { id: this.client?.user?.id || "77_SECURITY", tag: this.client?.user?.tag || "/77 SECURITY" },
        "initialized real-time security logging",
        `<#${logChannelId}>`,
        "This channel receives Anti-Nuke, Anti-Bot, Anti-Raid, Anti-Spam, AutoMod, and moderation actions."
      );
    }
    console.log(`[77 SECURITY BOT] Protection configuration confirmed for ${guild.name} (${guild.id}).`);
  }

  /** Reuses an existing security log channel or creates one without touching unrelated channels. */
  private async ensureSecurityLogChannel(guild: Guild): Promise<string | null> {
    const [settings] = await db
      .select()
      .from(guildSettings)
      .where(eq(guildSettings.guildId, guild.id));

    let logChannel = settings?.securityLogChannel
      ? await guild.channels.fetch(settings.securityLogChannel).catch(() => null)
      : null;

    if (!logChannel || logChannel.type !== ChannelType.GuildText) {
      logChannel = guild.channels.cache.find(
        (channel) =>
          channel.type === ChannelType.GuildText &&
          ["77-security-logs", "security-logs", "security-log"].includes(channel.name.toLowerCase())
      ) || null;
    }

    if (!logChannel) {
      const category = guild.channels.cache.find(
        (channel) =>
          channel.type === ChannelType.GuildCategory &&
          ["77 security", "security", "moderation"].includes(channel.name.toLowerCase())
      );

      try {
        logChannel = await guild.channels.create({
          name: "77-security-logs",
          type: ChannelType.GuildText,
          parent: category?.id,
          topic: "Real-time /77 SECURITY actions, alerts, Anti-Nuke and moderation audit logs.",
          reason: "/77 SECURITY automatic log channel setup",
        });
        console.log(`[77 SECURITY BOT] Created #77-security-logs in ${guild.name}.`);
      } catch (error) {
        const reason = "Unable to create #77-security-logs. Grant the bot Manage Channels and Send Messages, or create a text channel named 77-security-logs manually.";
        console.warn(`[77 SECURITY BOT] ${guild.name}: ${reason}`, error);
        await createSecurityLog({
          guildId: guild.id,
          eventType: "settings_change",
          severity: "warning",
          action: "SECURITY_LOG_CHANNEL_SETUP_FAILED",
          reason,
        });
        return null;
      }
    }

    await db
      .update(guildSettings)
      .set({ securityLogChannel: logChannel.id, updatedAt: new Date() })
      .where(eq(guildSettings.guildId, guild.id));

    return logChannel.id;
  }

  private async validateGuildPermissions(guild: Guild) {
    const botMember = await guild.members.fetchMe().catch(() => null);
    if (!botMember) return;

    const required = [
      [PermissionFlagsBits.ViewAuditLog, "View Audit Log"],
      [PermissionFlagsBits.BanMembers, "Ban Members"],
      [PermissionFlagsBits.KickMembers, "Kick Members"],
      [PermissionFlagsBits.ModerateMembers, "Moderate Members"],
      [PermissionFlagsBits.ManageMessages, "Manage Messages"],
      [PermissionFlagsBits.ManageChannels, "Manage Channels"],
      [PermissionFlagsBits.ManageRoles, "Manage Roles"],
      [PermissionFlagsBits.SendMessages, "Send Messages"],
      [PermissionFlagsBits.EmbedLinks, "Embed Links"],
    ] as const;

    const missing = required
      .filter(([permission]) => !botMember.permissions.has(permission))
      .map(([, label]) => label);

    if (missing.length === 0) return;

    const reason = `Bot permission preflight: missing ${missing.join(", ")}. Anti-Nuke can detect events only when View Audit Log is granted; enforcement requires the listed moderation permissions and a bot role above targets.`;
    console.warn(`[77 SECURITY BOT] ${guild.name}: ${reason}`);
    await createSecurityLog({
      guildId: guild.id,
      eventType: "settings_change",
      severity: "warning",
      action: "BOT_PERMISSION_PREFLIGHT_FAILED",
      reason,
      details: { missingPermissions: missing },
    });
  }

  private async syncAuthorizedGuilds() {
    if (!this.client) return;
    for (const guild of this.client.guilds.cache.values()) {
      if (isManagedGuild(guild.id)) {
        await this.configureGuild(guild);
      } else {
        console.warn(`[77 SECURITY BOT] Leaving unauthorized guild during startup: ${guild.name} (${guild.id}).`);
        await guild.leave().catch((error) => console.error("Unable to leave unauthorized guild:", error));
      }
    }
  }

  private async registerGuildCommands() {
    if (!this.client) return;
    for (const guild of this.client.guilds.cache.values()) {
      if (!isManagedGuild(guild.id)) continue;
      try {
        await guild.commands.set(slashCommands);
        console.log(`[77 SECURITY BOT] Slash commands deployed to ${guild.name}.`);
      } catch (error) {
        console.error(`[77 SECURITY BOT] Could not deploy commands to ${guild.name}:`, error);
      }
    }
  }

  private async findRecentAuditActor(guild: Guild, auditType: AuditLogEvent, targetId?: string): Promise<AuditActor | null> {
    await sleep(auditDelayMs);
    try {
      const auditLogs = await guild.fetchAuditLogs({ type: auditType, limit: 6 });
      const now = Date.now();
      const entry = auditLogs.entries.find((candidate) => {
        const candidateTargetId = candidate.target && typeof candidate.target === "object" && "id" in candidate.target
          ? String(candidate.target.id)
          : "";
        const targetMatches = !targetId || candidateTargetId === targetId;
        return targetMatches && now - candidate.createdTimestamp < 15_000;
      });

      if (!entry?.executor) return null;
      if (entry.executor.id === this.client?.user?.id) return null;
      return { id: entry.executor.id, tag: String(entry.executor.tag || entry.executor.username || entry.executor.id) };
    } catch (error) {
      console.error(`[77 SECURITY BOT] Failed to read audit logs for ${guild.name}:`, error);
      return null;
    }
  }

  private auditTypeFor(action: NukeAction): AuditLogEvent {
    const types: Record<NukeAction, AuditLogEvent> = {
      channelDelete: AuditLogEvent.ChannelDelete,
      channelCreate: AuditLogEvent.ChannelCreate,
      roleDelete: AuditLogEvent.RoleDelete,
      roleCreate: AuditLogEvent.RoleCreate,
      roleUpdate: AuditLogEvent.RoleUpdate,
      webhookCreate: AuditLogEvent.WebhookCreate,
      webhookDelete: AuditLogEvent.WebhookDelete,
      ban: AuditLogEvent.MemberBanAdd,
      kick: AuditLogEvent.MemberKick,
      botAdd: AuditLogEvent.BotAdd,
      guildUpdate: AuditLogEvent.GuildUpdate,
    };
    return types[action];
  }

  private async isProtectedActor(guild: Guild, executorId: string, scope: string): Promise<boolean> {
    if (executorId === guild.ownerId || executorId === this.client?.user?.id) return true;
    if (await isWhitelisted(guild.id, executorId, scope)) return true;

    const member = await guild.members.fetch(executorId).catch(() => null);
    if (!member) return false;
    for (const roleId of member.roles.cache.keys()) {
      if (await isWhitelisted(guild.id, roleId, scope)) return true;
    }
    return false;
  }

  private thresholdFor(action: NukeAction, settings: typeof antiNukeSettings.$inferSelect): number {
    const thresholds: Record<NukeAction, number> = {
      channelDelete: settings.maxChannelDeletions,
      channelCreate: settings.maxChannelCreations,
      roleDelete: settings.maxRoleDeletions,
      roleCreate: settings.maxRoleCreations,
      roleUpdate: settings.maxRoleCreations,
      webhookCreate: settings.maxWebhookCreations,
      webhookDelete: settings.maxWebhookCreations,
      ban: settings.maxBans,
      kick: settings.maxKicks,
      botAdd: 1,
      guildUpdate: 2,
    };
    return thresholds[action];
  }

  private recordAction(guildId: string, executorId: string, action: NukeAction, windowSeconds: number): number {
    const key = `${guildId}:${executorId}:${action}`;
    const now = Date.now();
    const cutoff = now - windowSeconds * 1000;
    const current = actionWindows.get(key) || { timestamps: [] };
    current.timestamps = current.timestamps.filter((timestamp) => timestamp > cutoff);
    current.timestamps.push(now);
    actionWindows.set(key, current);
    return current.timestamps.length;
  }

  private async handleNukeAction(guild: Guild, action: NukeAction, targetId: string, targetName: string) {
    const [security, nuke] = await Promise.all([
      db.select().from(securitySettings).where(eq(securitySettings.guildId, guild.id)).then((rows) => rows[0]),
      db.select().from(antiNukeSettings).where(eq(antiNukeSettings.guildId, guild.id)).then((rows) => rows[0]),
    ]);

    if (!security?.antiNukeEnabled || !nuke) return;
    if (action.startsWith("webhook") && !security.antiWebhookEnabled) return;
    if (action === "botAdd" && !security.antiBotEnabled) return;

    const actor = await this.findRecentAuditActor(guild, this.auditTypeFor(action), targetId);
    if (!actor) {
      // Fail safely: never punish an unknown audit actor.
      return;
    }

    if (await this.isProtectedActor(guild, actor.id, "anti_nuke")) {
      await this.sendSecurityEmbed(guild, "Whitelisted security action ignored", "info", actor, actionLabel(action), targetName, "Executor is owner or whitelisted.");
      return;
    }

    const count = this.recordAction(guild.id, actor.id, action, nuke.timeWindowSeconds);
    const threshold = this.thresholdFor(action, nuke);

    await createSecurityLog({
      guildId: guild.id,
      eventType: "anti_nuke",
      severity: count >= threshold ? "critical" : "warning",
      userId: actor.id,
      userTag: actor.tag,
      action: `ANTI-NUKE WATCH: ${action.toUpperCase()}`,
      targetId,
      targetName,
      reason: `${count}/${threshold} ${actionLabel(action)} by the same executor in ${nuke.timeWindowSeconds}s.`,
      details: { count, threshold, action, timeWindowSeconds: nuke.timeWindowSeconds },
    });

    if (count < threshold) {
      await this.sendSecurityEmbed(guild, "Security activity detected", "warning", actor, actionLabel(action), targetName, `${count}/${threshold} threshold reached.`);
      return;
    }

    const result = await this.enforceAgainstMember(guild, actor, nuke.actionOnTrigger as EnforcementAction, `Anti-Nuke: ${count} ${actionLabel(action)} in ${nuke.timeWindowSeconds}s`);
    await createSecurityLog({
      guildId: guild.id,
      eventType: "anti_nuke",
      severity: "critical",
      userId: actor.id,
      userTag: actor.tag,
      action: `ANTI-NUKE TRIGGERED: ${String(nuke.actionOnTrigger).toUpperCase()}`,
      targetId,
      targetName,
      reason: result.message,
      details: { count, threshold, configuredAction: nuke.actionOnTrigger, result },
    });
    await this.sendSecurityEmbed(guild, "ANTI-NUKE TRIGGERED", "critical", actor, actionLabel(action), targetName, result.message);
  }

  private async handleWebhookUpdate(guild: Guild, channelId: string, targetName: string) {
    // A webhook audit entry targets the webhook itself (not the channel), so do not
    // require a target ID match here. The event is already scoped to this channel.
    const created = await this.findRecentAuditActor(guild, AuditLogEvent.WebhookCreate);
    if (created) {
      await this.handleNukeActionWithKnownActor(guild, "webhookCreate", channelId, targetName, created);
      return;
    }
    const deleted = await this.findRecentAuditActor(guild, AuditLogEvent.WebhookDelete);
    if (deleted) {
      await this.handleNukeActionWithKnownActor(guild, "webhookDelete", channelId, targetName, deleted);
    }
  }

  private async handleNukeActionWithKnownActor(guild: Guild, action: NukeAction, targetId: string, targetName: string, actor: AuditActor) {
    const [security, nuke] = await Promise.all([
      db.select().from(securitySettings).where(eq(securitySettings.guildId, guild.id)).then((rows) => rows[0]),
      db.select().from(antiNukeSettings).where(eq(antiNukeSettings.guildId, guild.id)).then((rows) => rows[0]),
    ]);
    if (!security?.antiNukeEnabled || !security.antiWebhookEnabled || !nuke) return;
    if (await this.isProtectedActor(guild, actor.id, "anti_nuke")) return;

    const count = this.recordAction(guild.id, actor.id, action, nuke.timeWindowSeconds);
    const threshold = this.thresholdFor(action, nuke);
    if (count < threshold) return;

    const result = await this.enforceAgainstMember(guild, actor, nuke.actionOnTrigger as EnforcementAction, `Anti-Nuke: ${count} ${actionLabel(action)} in ${nuke.timeWindowSeconds}s`);
    await createSecurityLog({
      guildId: guild.id,
      eventType: "anti_nuke",
      severity: "critical",
      userId: actor.id,
      userTag: actor.tag,
      action: `ANTI-WEBHOOK TRIGGERED: ${String(nuke.actionOnTrigger).toUpperCase()}`,
      targetId,
      targetName,
      reason: result.message,
      details: { count, threshold, configuredAction: nuke.actionOnTrigger, result },
    });
    await this.sendSecurityEmbed(guild, "ANTI-WEBHOOK TRIGGERED", "critical", actor, actionLabel(action), targetName, result.message);
  }

  private async enforceAgainstMember(guild: Guild, actor: AuditActor, requestedAction: EnforcementAction, reason: string) {
    const member = await guild.members.fetch(actor.id).catch(() => null);

    if (requestedAction === "lockdown") {
      await toggleServerLockdown(guild.id, true, "/77 Anti-Nuke Engine");
      return { success: true, action: "lockdown", message: `Emergency lockdown activated. Executor ${actor.tag} was identified.` };
    }

    if (!member) {
      return { success: false, action: requestedAction, message: `Could not fetch ${actor.tag}; no punishment was applied. Audit event was logged.` };
    }

    try {
      if (requestedAction === "warn" || requestedAction === "delete") {
        await executeModerationCase({
          guildId: guild.id,
          actionType: "warn",
          targetId: actor.id,
          targetTag: actor.tag,
          moderatorId: this.client?.user?.id || "77_SECURITY",
          moderatorTag: "/77 Security Engine",
          reason,
        });
        return { success: true, action: "warn", message: `Warning issued to ${actor.tag}.` };
      }

      if (requestedAction === "revoke_roles") {
        const removable = member.roles.cache.filter((role) => !role.managed && role.editable && role.permissions.has(dangerousPermissions));
        if (removable.size === 0) {
          return { success: false, action: "revoke_roles", message: `No removable dangerous roles were found for ${actor.tag}; Discord hierarchy prevented changes.` };
        }
        await member.roles.remove(removable, reason);
        return { success: true, action: "revoke_roles", message: `Removed ${removable.size} dangerous role(s) from ${actor.tag}.` };
      }

      if (requestedAction === "timeout") {
        if (!member.moderatable) return { success: false, action: "timeout", message: `Cannot timeout ${actor.tag}; their role is above/equal to the bot or the bot lacks Moderate Members.` };
        await member.timeout(24 * 60 * 60 * 1000, reason);
        return { success: true, action: "timeout", message: `Applied a 24-hour security timeout to ${actor.tag}.` };
      }

      if (requestedAction === "kick") {
        if (!member.kickable) return { success: false, action: "kick", message: `Cannot kick ${actor.tag}; Discord role hierarchy or permissions blocked the action.` };
        await member.kick(reason);
        return { success: true, action: "kick", message: `Kicked ${actor.tag} from the guild.` };
      }

      if (requestedAction === "ban") {
        if (!member.bannable) return { success: false, action: "ban", message: `Cannot ban ${actor.tag}; Discord role hierarchy or permissions blocked the action.` };
        await member.ban({ reason, deleteMessageSeconds: 0 });
        return { success: true, action: "ban", message: `Banned ${actor.tag} from the guild.` };
      }

      return { success: false, action: requestedAction, message: `Unsupported configured enforcement action: ${requestedAction}.` };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown Discord API error";
      return { success: false, action: requestedAction, message: `Discord could not complete ${requestedAction}: ${message}` };
    }
  }

  private async handleMemberAdd(member: GuildMember) {
    const guild = member.guild;
    const [security, raid, nuke] = await Promise.all([
      db.select().from(securitySettings).where(eq(securitySettings.guildId, guild.id)).then((rows) => rows[0]),
      db.select().from(antiRaidSettings).where(eq(antiRaidSettings.guildId, guild.id)).then((rows) => rows[0]),
      db.select().from(antiNukeSettings).where(eq(antiNukeSettings.guildId, guild.id)).then((rows) => rows[0]),
    ]);
    if (!security || !raid) return;

    // Unauthorized bot invitation detection: remove the added bot where possible,
    // then apply the administrator-selected punishment to the inviter.
    if (member.user.bot && member.id !== this.client?.user?.id && security.antiBotEnabled) {
      const actor = await this.findRecentAuditActor(guild, AuditLogEvent.BotAdd, member.id);
      if (actor && !(await this.isProtectedActor(guild, actor.id, "anti_nuke"))) {
        let botRemoval = "The newly added bot could not be removed because Discord role hierarchy blocked it.";
        if (member.kickable) {
          await member.kick(`Unauthorized bot addition detected. Inviter: ${actor.tag}`).catch(() => null);
          botRemoval = `Removed newly added bot ${member.user.tag}.`;
        }

        const selectedAction = (nuke?.botAddAction || "kick") as EnforcementAction;
        const result = await this.enforceAgainstMember(
          guild,
          actor,
          selectedAction,
          `Unauthorized bot addition: ${member.user.tag}`
        );
        const finalReason = `${botRemoval} Inviter action (${selectedAction}): ${result.message}`;

        await createSecurityLog({
          guildId: guild.id,
          eventType: "anti_nuke",
          severity: "critical",
          userId: actor.id,
          userTag: actor.tag,
          action: `ANTI-BOT ADDITION: ${selectedAction.toUpperCase()}`,
          targetId: member.id,
          targetName: member.user.tag,
          reason: finalReason,
          details: { selectedAction, botRemoval, result },
        });
        await this.sendSecurityEmbed(guild, "UNAUTHORIZED BOT ADDITION", "critical", actor, `added bot • punishment: ${selectedAction}`, member.user.tag, finalReason);
      }
    }

    if (!security.antiRaidEnabled || member.user.bot) return;

    const now = Date.now();
    const key = guild.id;
    const cutoff = now - raid.joinWindowSeconds * 1000;
    const joins = (joinWindows.get(key) || []).filter((timestamp) => timestamp > cutoff);
    joins.push(now);
    joinWindows.set(key, joins);

    const accountAgeDays = (now - member.user.createdTimestamp) / 86_400_000;
    if (accountAgeDays < raid.minAccountAgeDays && !(await this.isProtectedActor(guild, member.id, "anti_raid"))) {
      const response = await this.applyRaidMemberAction(member, raid.suspiciousAccountHandling as EnforcementAction, `Account age ${accountAgeDays.toFixed(2)}d is below ${raid.minAccountAgeDays}d requirement.`);
      await createSecurityLog({
        guildId: guild.id,
        eventType: "anti_raid",
        severity: "warning",
        userId: member.id,
        userTag: member.user.tag,
        action: "SUSPICIOUS ACCOUNT AGE",
        targetId: member.id,
        targetName: member.user.tag,
        reason: response.message,
        details: { accountAgeDays, minimumDays: raid.minAccountAgeDays, action: raid.suspiciousAccountHandling },
      });
    }

    if (joins.length >= raid.maxJoinsPerWindow) {
      const action = raid.raidAction as EnforcementAction;
      const response = await this.applyRaidMemberAction(member, action, `Raid join velocity: ${joins.length} joins in ${raid.joinWindowSeconds}s.`);
      if (raid.autoLockdownOnRaid) await toggleServerLockdown(guild.id, true, "/77 Anti-Raid Shield");

      await createSecurityLog({
        guildId: guild.id,
        eventType: "anti_raid",
        severity: "critical",
        userId: member.id,
        userTag: member.user.tag,
        action: "MASS RAID DETECTED",
        targetId: member.id,
        targetName: member.user.tag,
        reason: response.message,
        details: { joins: joins.length, threshold: raid.maxJoinsPerWindow, action, autoLockdown: raid.autoLockdownOnRaid },
      });
      await this.sendSecurityEmbed(guild, "MASS RAID DETECTED", "critical", { id: member.id, tag: member.user.tag }, "joined during a raid", member.user.tag, response.message);
    }
  }

  private async applyRaidMemberAction(member: GuildMember, action: EnforcementAction, reason: string) {
    try {
      if (action === "verification" || action === "warn") return { success: true, action, message: `Verification required for ${member.user.tag}; no destructive action was taken.` };
      if (action === "lockdown") return { success: true, action, message: `Raid lockdown initiated after ${member.user.tag} joined.` };
      if (action === "kick") {
        if (!member.kickable) return { success: false, action, message: `Cannot kick ${member.user.tag}; hierarchy/permissions blocked it.` };
        await member.kick(reason);
        return { success: true, action, message: `Kicked suspicious raid joiner ${member.user.tag}.` };
      }
      if (action === "ban") {
        if (!member.bannable) return { success: false, action, message: `Cannot ban ${member.user.tag}; hierarchy/permissions blocked it.` };
        await member.ban({ reason, deleteMessageSeconds: 0 });
        return { success: true, action, message: `Banned suspicious raid joiner ${member.user.tag}.` };
      }
      return { success: true, action, message: `Verification required for ${member.user.tag}.` };
    } catch (error) {
      return { success: false, action, message: `Raid action failed: ${error instanceof Error ? error.message : "Unknown error"}` };
    }
  }

  private async handleMessageSpamAndAutoMod(message: any) {
    const guild = message.guild as Guild;
    const [security, spam] = await Promise.all([
      db.select().from(securitySettings).where(eq(securitySettings.guildId, guild.id)).then((rows) => rows[0]),
      db.select().from(antiSpamSettings).where(eq(antiSpamSettings.guildId, guild.id)).then((rows) => rows[0]),
    ]);
    if (!security?.antiSpamEnabled || !spam) return;
    if (await this.isProtectedActor(guild, message.author.id, "anti_spam")) return;

    const autoModResult = await scanMessageAutoMod(guild.id, message.author.id, message.author.tag, message.content, message.channel.id);
    if (!autoModResult.passed) {
      await message.delete().catch(() => null);
      const action = (autoModResult.action || "delete") as EnforcementAction;
      const member = message.member as GuildMember | null;
      const result = member ? await this.applyMessageAction(member, action, autoModResult.message || "AutoMod rule violation") : { message: "Message deleted." };
      await this.sendSecurityEmbed(guild, "AUTOMOD BLOCKED MESSAGE", "warning", { id: message.author.id, tag: message.author.tag }, "posted blocked content", message.channel.toString(), result.message);
      return;
    }

    const now = Date.now();
    const key = `${guild.id}:${message.author.id}`;
    const cutoff = now - spam.spamWindowSeconds * 1000;
    const window = messageWindows.get(key) || { timestamps: [], recentMessages: [] };
    window.timestamps = window.timestamps.filter((timestamp) => timestamp > cutoff);
    window.recentMessages = window.recentMessages.slice(-5);
    window.timestamps.push(now);
    window.recentMessages.push(message.content.trim().toLowerCase());
    messageWindows.set(key, window);

    const duplicateCount = window.recentMessages.filter((entry) => entry === message.content.trim().toLowerCase()).length;
    const mentionCount = message.mentions.users.size + message.mentions.roles.size + (message.mentions.everyone ? 10 : 0);
    const emojiCount = (message.content.match(/<a?:\w+:\d+>|\p{Extended_Pictographic}/gu) || []).length;
    const letters = (message.content.match(/[A-Za-z]/g) || []).length;
    const caps = (message.content.match(/[A-Z]/g) || []).length;
    const capsPercent = letters ? (caps / letters) * 100 : 0;

    let reason = "";
    if (window.timestamps.length > spam.maxMessagesPerWindow) reason = `Message flood: ${window.timestamps.length}/${spam.maxMessagesPerWindow} messages in ${spam.spamWindowSeconds}s.`;
    else if (duplicateCount >= 3) reason = `Duplicate message spam: same content posted ${duplicateCount} times.`;
    else if (mentionCount > spam.maxMentions) reason = `Mention spam: ${mentionCount}/${spam.maxMentions} mentions.`;
    else if (emojiCount > spam.maxEmojis) reason = `Emoji spam: ${emojiCount}/${spam.maxEmojis} emojis.`;
    else if (letters > 8 && capsPercent > spam.maxCapsPercentage) reason = `Caps spam: ${Math.round(capsPercent)}% caps exceeds ${spam.maxCapsPercentage}% limit.`;

    if (!reason) return;
    await message.delete().catch(() => null);
    const result = message.member ? await this.applyMessageAction(message.member as GuildMember, spam.spamAction as EnforcementAction, reason) : { message: "Spam message deleted." };
    await createSecurityLog({
      guildId: guild.id,
      eventType: "anti_spam",
      severity: "warning",
      userId: message.author.id,
      userTag: message.author.tag,
      action: "ANTI-SPAM ENFORCEMENT",
      targetId: message.channel.id,
      targetName: message.channel.toString(),
      reason: result.message,
      details: { configuredAction: spam.spamAction, detection: reason },
    });
    await this.sendSecurityEmbed(guild, "ANTI-SPAM ENFORCEMENT", "warning", { id: message.author.id, tag: message.author.tag }, "sent spam", message.channel.toString(), result.message);
  }

  private async applyMessageAction(member: GuildMember, action: EnforcementAction, reason: string) {
    try {
      if (action === "delete" || action === "warn") {
        if (action === "warn") {
          await executeModerationCase({
            guildId: member.guild.id,
            actionType: "warn",
            targetId: member.id,
            targetTag: member.user.tag,
            moderatorId: this.client?.user?.id || "77_SECURITY",
            moderatorTag: "/77 Security Engine",
            reason,
          });
        }
        return { success: true, message: action === "warn" ? `Message deleted and ${member.user.tag} warned.` : "Spam message deleted." };
      }
      if (action === "timeout") {
        if (!member.moderatable) return { success: false, message: `Message deleted, but ${member.user.tag} could not be timed out due to Discord hierarchy.` };
        await member.timeout(15 * 60 * 1000, reason);
        return { success: true, message: `Message deleted and ${member.user.tag} timed out for 15 minutes.` };
      }
      if (action === "kick") {
        if (!member.kickable) return { success: false, message: `Message deleted, but ${member.user.tag} could not be kicked due to Discord hierarchy.` };
        await member.kick(reason);
        return { success: true, message: `Message deleted and ${member.user.tag} kicked.` };
      }
      if (action === "ban") {
        if (!member.bannable) return { success: false, message: `Message deleted, but ${member.user.tag} could not be banned due to Discord hierarchy.` };
        await member.ban({ reason, deleteMessageSeconds: 0 });
        return { success: true, message: `Message deleted and ${member.user.tag} banned.` };
      }
      return { success: true, message: "Spam message deleted." };
    } catch (error) {
      return { success: false, message: `Message was deleted but the configured action failed: ${error instanceof Error ? error.message : "Unknown error"}` };
    }
  }

  private async sendSecurityEmbed(guild: Guild, title: string, severity: "info" | "warning" | "critical", actor: AuditActor, action: string, target: string, reason: string) {
    const [settings] = await db.select().from(guildSettings).where(eq(guildSettings.guildId, guild.id));
    if (!settings?.securityLogChannel) return;

    const color = severity === "critical" ? 0xef4444 : severity === "warning" ? 0xf59e0b : 0x06b6d4;
    const embed = new EmbedBuilder()
      .setColor(color)
      .setTitle(`🛡️ /77 SECURITY • ${title}`)
      .addFields(
        { name: "User / Executor", value: `${actor.tag}\n\`${actor.id}\``, inline: true },
        { name: "Action", value: action, inline: true },
        { name: "Target", value: target || "Unknown", inline: true },
        { name: "Reason / Result", value: reason.slice(0, 1024), inline: false }
      )
      .setFooter({ text: `${guild.name} • Real-time security audit` })
      .setTimestamp();

    const channel = await guild.channels.fetch(settings.securityLogChannel).catch(() => null);
    if (channel && channel.isTextBased() && "send" in channel) {
      await channel.send({ embeds: [embed] }).catch((error) => console.error("[77 SECURITY BOT] Failed to send security embed:", error));
    }
  }

  private canModerate(interaction: any) {
    return interaction.guild?.ownerId === interaction.user.id || interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) || interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers) || interaction.memberPermissions?.has(PermissionFlagsBits.BanMembers);
  }

  private async handleSlashCommand(interaction: any) {
    const guild = interaction.guild as Guild;
    const command = interaction.commandName;

    if (command === "help") {
      const embed = new EmbedBuilder()
        .setColor(0x06b6d4)
        .setTitle("🛡️ /77 SECURITY • Commands")
        .setDescription("Protection is active 24/7 in this authorized guild.")
        .addFields(
          { name: "Security", value: "`/status` • `/lockdown`" },
          { name: "Moderation", value: "`/warn` • `/timeout` • `/kick` • `/ban` • `/purge`" }
        );
      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    if (command === "status") {
      const status = this.getStatus();
      await interaction.reply({ content: `🟢 **/77 SECURITY is online**\nGuilds protected: **${status.guildsConnected}**\nDiscord latency: **${status.pingMs >= 0 ? status.pingMs : "connecting"} ms**`, ephemeral: true });
      return;
    }

    if (!this.canModerate(interaction)) {
      await interaction.reply({ content: "❌ You need Manage Server, Moderate Members, or Ban Members permission to use this command.", ephemeral: true });
      return;
    }

    if (command === "lockdown") {
      const activate = interaction.options.getBoolean("activate", true);
      await toggleServerLockdown(guild.id, activate, interaction.user.tag);
      const result = activate ? "Emergency lockdown activated by an authorized moderator." : "Emergency lockdown lifted by an authorized moderator.";
      await this.sendSecurityEmbed(
        guild,
        activate ? "EMERGENCY LOCKDOWN ACTIVATED" : "EMERGENCY LOCKDOWN LIFTED",
        activate ? "critical" : "info",
        { id: interaction.user.id, tag: interaction.user.tag },
        activate ? "activated lockdown" : "lifted lockdown",
        guild.name,
        result
      );
      await interaction.reply({ content: activate ? "🚨 **Emergency lockdown is now active.** All events are being audited at critical sensitivity." : "✅ **Emergency lockdown has been lifted.**", ephemeral: false });
      return;
    }

    if (command === "purge") {
      const amount = interaction.options.getInteger("amount", true);
      const channel = interaction.channel;
      if (!channel?.isTextBased() || !("bulkDelete" in channel)) {
        await interaction.reply({ content: "❌ This command must be used in a standard text channel.", ephemeral: true });
        return;
      }
      const deleted = await (channel as any).bulkDelete(amount, true).catch(() => null);
      if (deleted) {
        await this.sendSecurityEmbed(
          guild,
          "MODERATION PURGE",
          "info",
          { id: interaction.user.id, tag: interaction.user.tag },
          `purged ${deleted.size} messages`,
          channel.toString(),
          "Manual moderation purge completed."
        );
      }
      await interaction.reply({ content: deleted ? `🧹 Deleted **${deleted.size}** recent messages.` : "❌ I could not delete those messages. Messages older than 14 days cannot be bulk deleted.", ephemeral: true });
      return;
    }

    const user = interaction.options.getUser("user", true);
    const member = await guild.members.fetch(user.id).catch(() => null);
    const reason = interaction.options.getString("reason", true);
    if (!member) {
      await interaction.reply({ content: "❌ That member is not currently in this guild.", ephemeral: true });
      return;
    }
    if (user.id === guild.ownerId || (await this.isProtectedActor(guild, user.id, "moderation"))) {
      await interaction.reply({ content: "❌ That member is protected by owner/whitelist policy.", ephemeral: true });
      return;
    }

    if (command === "warn") {
      await executeModerationCase({ guildId: guild.id, actionType: "warn", targetId: user.id, targetTag: user.tag, moderatorId: interaction.user.id, moderatorTag: interaction.user.tag, reason });
      await this.sendSecurityEmbed(guild, "MODERATION WARNING", "info", { id: interaction.user.id, tag: interaction.user.tag }, "issued a warning", user.tag, reason);
      await interaction.reply(`⚠️ Warned **${user.tag}**. Case logged.`);
      return;
    }

    if (command === "timeout") {
      const minutes = interaction.options.getInteger("minutes", true);
      if (!member.moderatable) {
        await interaction.reply({ content: "❌ I cannot timeout that member due to role hierarchy or missing permission.", ephemeral: true });
        return;
      }
      await member.timeout(minutes * 60_000, reason);
      await executeModerationCase({ guildId: guild.id, actionType: "timeout", targetId: user.id, targetTag: user.tag, moderatorId: interaction.user.id, moderatorTag: interaction.user.tag, reason, durationMinutes: minutes });
      await this.sendSecurityEmbed(guild, "MODERATION TIMEOUT", "warning", { id: interaction.user.id, tag: interaction.user.tag }, `timed out for ${minutes} minutes`, user.tag, reason);
      await interaction.reply(`⏳ Timed out **${user.tag}** for **${minutes} minutes**.`);
      return;
    }

    if (command === "kick") {
      if (!member.kickable) {
        await interaction.reply({ content: "❌ I cannot kick that member due to role hierarchy or missing permission.", ephemeral: true });
        return;
      }
      await member.kick(reason);
      await executeModerationCase({ guildId: guild.id, actionType: "kick", targetId: user.id, targetTag: user.tag, moderatorId: interaction.user.id, moderatorTag: interaction.user.tag, reason });
      await this.sendSecurityEmbed(guild, "MODERATION KICK", "warning", { id: interaction.user.id, tag: interaction.user.tag }, "kicked member", user.tag, reason);
      await interaction.reply(`🥾 Kicked **${user.tag}**.`);
      return;
    }

    if (command === "ban") {
      if (!member.bannable) {
        await interaction.reply({ content: "❌ I cannot ban that member due to role hierarchy or missing permission.", ephemeral: true });
        return;
      }
      await member.ban({ reason, deleteMessageSeconds: 0 });
      await executeModerationCase({ guildId: guild.id, actionType: "ban", targetId: user.id, targetTag: user.tag, moderatorId: interaction.user.id, moderatorTag: interaction.user.tag, reason });
      await this.sendSecurityEmbed(guild, "MODERATION BAN", "critical", { id: interaction.user.id, tag: interaction.user.tag }, "banned member", user.tag, reason);
      await interaction.reply(`🔨 Banned **${user.tag}**.`);
    }
  }

  private loginBot(token: string) {
    if (this.isConnecting || !this.client) return;
    this.isConnecting = true;
    this.client.login(token).catch((error) => {
      this.isConnecting = false;
      console.error("[77 SECURITY BOT] Login failed:", error.message);
    });
  }

  public getStatus() {
    const authorizedGuilds = this.client ? [...this.client.guilds.cache.values()].filter((guild) => isManagedGuild(guild.id)) : [];
    const ping = this.client?.ws.ping ?? -1;
    return {
      online: this.isReady && this.client !== null,
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      pingMs: ping,
      guildsConnected: authorizedGuilds.length,
      userCount: authorizedGuilds.reduce((total, guild) => total + guild.memberCount, 0),
      tokenConfigured: Boolean(process.env.DISCORD_BOT_TOKEN && !process.env.DISCORD_BOT_TOKEN.includes("your_discord_bot_token")),
      authorizedGuildIds: MANAGED_GUILD_IDS,
    };
  }
}

export const globalBotInstance = new SecurityBotClient();
