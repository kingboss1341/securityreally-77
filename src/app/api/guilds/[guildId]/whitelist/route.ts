import { NextResponse } from "next/server";
import { db } from "@/db";
import { whitelists } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createSecurityLog, ensureDbInitialized } from "@/lib/security-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    await ensureDbInitialized();
    const { guildId } = await params;

    const list = await db
      .select()
      .from(whitelists)
      .where(eq(whitelists.guildId, guildId));

    return NextResponse.json({ whitelist: list });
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

    const { targetId, targetType, targetName, protectedActions = ["all"], addedBy = "Dashboard Admin" } = body;

    if (!targetId || !targetType || !targetName) {
      return NextResponse.json(
        { error: "Missing required fields: targetId, targetType, targetName" },
        { status: 400 }
      );
    }

    const [newItem] = await db
      .insert(whitelists)
      .values({
        guildId,
        targetId,
        targetType,
        targetName,
        protectedActions,
        addedBy,
      })
      .returning();

    await createSecurityLog({
      guildId,
      eventType: "whitelist_change",
      severity: "info",
      action: "WHITELIST_ADDED",
      targetId,
      targetName,
      reason: `Whitelisted ${targetType} for actions: ${protectedActions.join(", ")}`,
    });

    return NextResponse.json({ success: true, item: newItem });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
