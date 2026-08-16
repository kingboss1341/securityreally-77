import { NextResponse } from "next/server";
import { db } from "@/db";
import { moderationCases, warnings, guildSettings } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { executeModerationCase, ensureDbInitialized } from "@/lib/security-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    await ensureDbInitialized();
    const { guildId } = await params;

    const cases = await db
      .select()
      .from(moderationCases)
      .where(eq(moderationCases.guildId, guildId))
      .orderBy(desc(moderationCases.createdAt));

    const allWarnings = await db
      .select()
      .from(warnings)
      .where(eq(warnings.guildId, guildId))
      .orderBy(desc(warnings.createdAt));

    const [settings] = await db
      .select()
      .from(guildSettings)
      .where(eq(guildSettings.guildId, guildId));

    return NextResponse.json({
      cases,
      warnings: allWarnings,
      escalationConfig: settings?.violationEscalation || [],
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    await ensureDbInitialized();
    const { guildId } = await params;
    const body = await request.json();

    const {
      actionType,
      targetId,
      targetTag,
      moderatorId = "ADMIN_DASHBOARD",
      moderatorTag = "Dashboard Administrator",
      reason = "Moderation action issued via /77 SECURITY Dashboard",
      durationMinutes = 0,
    } = body;

    if (!actionType || !targetId || !targetTag) {
      return NextResponse.json(
        { error: "Missing required fields: actionType, targetId, targetTag" },
        { status: 400 }
      );
    }

    const modCase = await executeModerationCase({
      guildId,
      actionType,
      targetId,
      targetTag,
      moderatorId,
      moderatorTag,
      reason,
      durationMinutes,
    });

    return NextResponse.json({ success: true, case: modCase });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
