import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  securitySettings,
  antiNukeSettings,
  antiRaidSettings,
  antiSpamSettings,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { createSecurityLog, ensureDbInitialized } from "@/lib/security-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    await ensureDbInitialized();
    const { guildId } = await params;

    const [sec] = await db.select().from(securitySettings).where(eq(securitySettings.guildId, guildId));
    const [nuke] = await db.select().from(antiNukeSettings).where(eq(antiNukeSettings.guildId, guildId));
    const [raid] = await db.select().from(antiRaidSettings).where(eq(antiRaidSettings.guildId, guildId));
    const [spam] = await db.select().from(antiSpamSettings).where(eq(antiSpamSettings.guildId, guildId));

    return NextResponse.json({
      flags: sec || {},
      antiNuke: nuke || {},
      antiRaid: raid || {},
      antiSpam: spam || {},
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    await ensureDbInitialized();
    const { guildId } = await params;
    const body = await request.json();

    const { flags, antiNuke, antiRaid, antiSpam } = body;

    if (flags) {
      await db
        .insert(securitySettings)
        .values({ guildId, ...flags, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: securitySettings.guildId,
          set: { ...flags, updatedAt: new Date() },
        });
    }

    if (antiNuke) {
      await db
        .insert(antiNukeSettings)
        .values({ guildId, ...antiNuke, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: antiNukeSettings.guildId,
          set: { ...antiNuke, updatedAt: new Date() },
        });
    }

    if (antiRaid) {
      await db
        .insert(antiRaidSettings)
        .values({ guildId, ...antiRaid, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: antiRaidSettings.guildId,
          set: { ...antiRaid, updatedAt: new Date() },
        });
    }

    if (antiSpam) {
      await db
        .insert(antiSpamSettings)
        .values({ guildId, ...antiSpam, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: antiSpamSettings.guildId,
          set: { ...antiSpam, updatedAt: new Date() },
        });
    }

    await createSecurityLog({
      guildId,
      eventType: "settings_change",
      severity: "info",
      action: "SECURITY_CONFIGURATION_UPDATED",
      reason: "Dashboard security settings modified by administrator",
      details: body,
    });

    return NextResponse.json({ success: true, message: "Security parameters updated successfully" });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
