import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  serial,
  primaryKey,
} from "drizzle-orm/pg-core";

// 1. Guilds table
export const guilds = pgTable("guilds", {
  id: text("id").primaryKey(), // Discord Guild ID
  name: text("name").notNull(),
  icon: text("icon"),
  ownerId: text("owner_id").notNull(),
  isBotPresent: boolean("is_bot_present").default(true).notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 2. Guild General Settings
export const guildSettings = pgTable("guild_settings", {
  guildId: text("guild_id")
    .primaryKey()
    .references(() => guilds.id, { onDelete: "cascade" }),
  prefix: text("prefix").default("/").notNull(),
  securityRole: text("security_role"),
  modRole: text("mod_role"),
  verificationRole: text("verification_role"),
  muteRole: text("mute_role"),
  securityLogChannel: text("security_log_channel"),
  modLogChannel: text("mod_log_channel"),
  raidLogChannel: text("raid_log_channel"),
  verificationChannel: text("verification_channel"),
  automodLogChannel: text("automod_log_channel"),
  violationEscalation: jsonb("violation_escalation").default([
    { violationCount: 1, action: "warn", durationMinutes: 0 },
    { violationCount: 2, action: "timeout", durationMinutes: 10 },
    { violationCount: 3, action: "timeout", durationMinutes: 60 },
    { violationCount: 4, action: "kick", durationMinutes: 0 },
    { violationCount: 5, action: "ban", durationMinutes: 0 },
  ]),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 3. Security Settings Overview Flags
export const securitySettings = pgTable("security_settings", {
  guildId: text("guild_id")
    .primaryKey()
    .references(() => guilds.id, { onDelete: "cascade" }),
  antiNukeEnabled: boolean("anti_nuke_enabled").default(true).notNull(),
  antiRaidEnabled: boolean("anti_raid_enabled").default(true).notNull(),
  antiSpamEnabled: boolean("anti_spam_enabled").default(true).notNull(),
  antiWebhookEnabled: boolean("anti_webhook_enabled").default(true).notNull(),
  antiBotEnabled: boolean("anti_bot_enabled").default(true).notNull(),
  autoModEnabled: boolean("automod_enabled").default(true).notNull(),
  verificationEnabled: boolean("verification_enabled").default(true).notNull(),
  isLockdown: boolean("is_lockdown").default(false).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 4. Anti-Nuke Settings
export const antiNukeSettings = pgTable("anti_nuke_settings", {
  guildId: text("guild_id")
    .primaryKey()
    .references(() => guilds.id, { onDelete: "cascade" }),
  maxChannelDeletions: integer("max_channel_deletions").default(3).notNull(),
  maxChannelCreations: integer("max_channel_creations").default(5).notNull(),
  maxRoleDeletions: integer("max_role_deletions").default(3).notNull(),
  maxRoleCreations: integer("max_role_creations").default(5).notNull(),
  maxWebhookCreations: integer("max_webhook_creations").default(3).notNull(),
  maxBans: integer("max_bans").default(3).notNull(),
  maxKicks: integer("max_kicks").default(5).notNull(),
  timeWindowSeconds: integer("time_window_seconds").default(10).notNull(),
  actionOnTrigger: text("action_on_trigger").default("ban").notNull(), // warn, timeout, kick, ban, revoke_roles, lockdown
  botAddAction: text("bot_add_action").default("kick").notNull(), // warn, timeout, kick, ban, revoke_roles, lockdown
  notifyOwner: boolean("notify_owner").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 5. Anti-Raid Settings
export const antiRaidSettings = pgTable("anti_raid_settings", {
  guildId: text("guild_id")
    .primaryKey()
    .references(() => guilds.id, { onDelete: "cascade" }),
  maxJoinsPerWindow: integer("max_joins_per_window").default(5).notNull(),
  joinWindowSeconds: integer("join_window_seconds").default(10).notNull(),
  minAccountAgeDays: integer("min_account_age_days").default(3).notNull(),
  suspiciousAccountHandling: text("suspicious_account_handling").default("verification").notNull(), // verification, kick, ban
  raidAction: text("raid_action").default("lockdown").notNull(), // verification, kick, ban, lockdown
  raidAlertChannel: text("raid_alert_channel"),
  autoLockdownOnRaid: boolean("auto_lockdown_on_raid").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 6. Anti-Spam Settings
export const antiSpamSettings = pgTable("anti_spam_settings", {
  guildId: text("guild_id")
    .primaryKey()
    .references(() => guilds.id, { onDelete: "cascade" }),
  maxMessagesPerWindow: integer("max_messages_per_window").default(5).notNull(),
  spamWindowSeconds: integer("spam_window_seconds").default(5).notNull(),
  maxMentions: integer("max_mentions").default(5).notNull(),
  maxEmojis: integer("max_emojis").default(10).notNull(),
  maxCapsPercentage: integer("max_caps_percentage").default(70).notNull(),
  blockInvites: boolean("block_invites").default(true).notNull(),
  blockLinks: boolean("block_links").default(false).notNull(),
  spamAction: text("spam_action").default("timeout").notNull(), // delete, warn, timeout, kick, ban
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 7. AutoMod Custom Rules
export const autoModRules = pgTable("automod_rules", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull().references(() => guilds.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  ruleType: text("rule_type").notNull(), // bad_words, invite_filter, link_filter, caps_filter, spam, mention_spam, emoji_spam, attachment_filter, excessive_chars
  enabled: boolean("enabled").default(true).notNull(),
  customWords: jsonb("custom_words").default([]),
  allowedDomains: jsonb("allowed_domains").default(["discord.com", "discord.gg", "youtube.com", "github.com"]),
  exemptRoles: jsonb("exempt_roles").default([]),
  exemptChannels: jsonb("exempt_channels").default([]),
  action: text("action").default("delete").notNull(), // delete, warn, timeout
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 8. Moderation Cases
export const moderationCases = pgTable("moderation_cases", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull().references(() => guilds.id, { onDelete: "cascade" }),
  caseNumber: integer("case_number").notNull(),
  actionType: text("action_type").notNull(), // warn, timeout, kick, ban, unban, softban, purge, lock, unlock, slowmode
  targetId: text("target_id").notNull(),
  targetTag: text("target_tag").notNull(),
  targetAvatar: text("target_avatar"),
  moderatorId: text("moderator_id").notNull(),
  moderatorTag: text("moderator_tag").notNull(),
  reason: text("reason").default("No reason provided").notNull(),
  durationMinutes: integer("duration_minutes").default(0),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 9. User Warnings
export const warnings = pgTable("warnings", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull().references(() => guilds.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull(),
  userTag: text("user_tag").notNull(),
  moderatorId: text("moderator_id").notNull(),
  moderatorTag: text("moderator_tag").notNull(),
  reason: text("reason").notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 10. Whitelists
export const whitelists = pgTable("whitelists", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull().references(() => guilds.id, { onDelete: "cascade" }),
  targetId: text("target_id").notNull(),
  targetType: text("target_type").notNull(), // user, role, bot
  targetName: text("target_name").notNull(),
  protectedActions: jsonb("protected_actions").default(["all"]), // all, anti_nuke, anti_raid, anti_spam, automod
  addedBy: text("added_by").notNull(),
  addedAt: timestamp("added_at").defaultNow().notNull(),
});

// 11. Verification Configs
export const verificationConfigs = pgTable("verification_configs", {
  guildId: text("guild_id")
    .primaryKey()
    .references(() => guilds.id, { onDelete: "cascade" }),
  channelId: text("channel_id"),
  roleId: text("role_id"),
  minAccountAgeDays: integer("min_account_age_days").default(3).notNull(),
  requireCaptcha: boolean("require_captcha").default(false).notNull(),
  welcomeMessage: text("welcome_message").default("Click the button below to complete verification and gain access to the server.").notNull(),
  unverifiedKickMinutes: integer("unverified_kick_minutes").default(0).notNull(), // 0 = disabled
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 12. Security Logs & Audit History
export const securityLogs = pgTable("security_logs", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull().references(() => guilds.id, { onDelete: "cascade" }),
  eventType: text("event_type").notNull(), // anti_nuke, anti_raid, anti_spam, automod, moderation, lockdown, verification, whitelist_change, settings_change
  severity: text("severity").default("info").notNull(), // info, warning, dangerous, critical
  userId: text("user_id"),
  userTag: text("user_tag"),
  action: text("action").notNull(),
  targetId: text("target_id"),
  targetName: text("target_name"),
  reason: text("reason"),
  details: jsonb("details").default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 13. Raid Events History
export const raidEvents = pgTable("raid_events", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull().references(() => guilds.id, { onDelete: "cascade" }),
  joinCount: integer("join_count").notNull(),
  timeWindowSeconds: integer("time_window_seconds").notNull(),
  status: text("status").default("mitigated").notNull(), // detected, mitigated, resolved
  actionTaken: text("action_taken").notNull(),
  joinedUserIds: jsonb("joined_user_ids").default([]),
  detectedAt: timestamp("detected_at").defaultNow().notNull(),
});

// 14. Bot System Status & Performance Metrics
export const botStatusMetrics = pgTable("bot_status_metrics", {
  id: serial("id").primaryKey(),
  uptimeSeconds: integer("uptime_seconds").notNull(),
  latencyMs: integer("latency_ms").notNull(),
  cpuUsagePercent: integer("cpu_usage_percent").notNull(),
  memUsageMb: integer("mem_usage_mb").notNull(),
  guildCount: integer("guild_count").notNull(),
  userCount: integer("user_count").notNull(),
  databaseStatus: text("database_status").default("CONNECTED").notNull(),
  redisStatus: text("redis_status").default("CONNECTED").notNull(),
  apiStatus: text("api_status").default("HEALTHY").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
