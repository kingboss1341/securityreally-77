import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  guilds,
  guildSettings,
  securitySettings,
  antiNukeSettings,
  antiRaidSettings,
  antiSpamSettings,
  verificationConfigs,
  autoModRules,
  whitelists,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureDbInitialized } from "@/lib/security-service";
import { isManagedGuild } from "@/lib/guild-scope";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    await ensureDbInitialized();
    const { guildId } = await params;
    if (!isManagedGuild(guildId)) {
      return NextResponse.json({ error: "This guild is not authorized for /77 SECURITY." }, { status: 403 });
    }

    const [guild] = await db.select().from(guilds).where(eq(guilds.id, guildId));
    if (!guild) {
      return NextResponse.json({ error: "Guild not found" }, { status: 404 });
    }

    const [gSettings] = await db.select().from(guildSettings).where(eq(guildSettings.guildId, guildId));
    const [secSettings] = await db.select().from(securitySettings).where(eq(securitySettings.guildId, guildId));
    const [nukeSettings] = await db.select().from(antiNukeSettings).where(eq(antiNukeSettings.guildId, guildId));
    const [raidSettings] = await db.select().from(antiRaidSettings).where(eq(antiRaidSettings.guildId, guildId));
    const [spamSettings] = await db.select().from(antiSpamSettings).where(eq(antiSpamSettings.guildId, guildId));
    const [verifSettings] = await db.select().from(verificationConfigs).where(eq(verificationConfigs.guildId, guildId));
    const rules = await db.select().from(autoModRules).where(eq(autoModRules.guildId, guildId));
    const whitelistItems = await db.select().from(whitelists).where(eq(whitelists.guildId, guildId));

    return NextResponse.json({
      guild,
      settings: gSettings || {},
      security: secSettings || {},
      antiNuke: nukeSettings || {},
      antiRaid: raidSettings || {},
      antiSpam: spamSettings || {},
      verification: verifSettings || {},
      autoModRules: rules,
      whitelist: whitelistItems,
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
