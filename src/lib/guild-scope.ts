// /77 SECURITY is intentionally scoped to these two authorized Discord guilds only.
// Do not add a server here unless the owner explicitly authorizes it.
export const MANAGED_GUILDS = [
  {
    id: "1369527041329860628",
    name: "/77",
  },
  {
    id: "1338877587841355909",
    name: "WADAJIR DEVELOPERS",
  },
] as const;

export const MANAGED_GUILD_IDS = MANAGED_GUILDS.map((guild) => guild.id);

export function isManagedGuild(guildId: string): boolean {
  return MANAGED_GUILD_IDS.includes(guildId as (typeof MANAGED_GUILD_IDS)[number]);
}
