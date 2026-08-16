import { NextResponse } from "next/server";
import { db } from "@/db";
import { guilds, securitySettings } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { ensureDbInitialized } from "@/lib/security-service";
import { MANAGED_GUILD_IDS } from "@/lib/guild-scope";

export async function GET() {
  try {
    await ensureDbInitialized();

    // Only /77 and WADAJIR DEVELOPERS are authorized for this dashboard.
    const authorizedGuilds = await db
      .select()
      .from(guilds)
      .where(inArray(guilds.id, MANAGED_GUILD_IDS));

    const result = await Promise.all(
      authorizedGuilds.map(async (guild) => {
        const [security] = await db
          .select()
          .from(securitySettings)
          .where(eq(securitySettings.guildId, guild.id));
        return {
          ...guild,
          isLockdown: security?.isLockdown ?? false,
          securitySettings: security || null,
        };
      })
    );

    return NextResponse.json({ guilds: result });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
