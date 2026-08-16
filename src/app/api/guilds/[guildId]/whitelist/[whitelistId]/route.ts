import { NextResponse } from "next/server";
import { db } from "@/db";
import { whitelists } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { createSecurityLog, ensureDbInitialized } from "@/lib/security-service";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ guildId: string; whitelistId: string }> }
) {
  try {
    await ensureDbInitialized();
    const { guildId, whitelistId } = await params;
    const id = parseInt(whitelistId, 10);

    const [existing] = await db
      .select()
      .from(whitelists)
      .where(and(eq(whitelists.id, id), eq(whitelists.guildId, guildId)));

    if (!existing) {
      return NextResponse.json({ error: "Whitelist entry not found" }, { status: 404 });
    }

    await db.delete(whitelists).where(eq(whitelists.id, id));

    await createSecurityLog({
      guildId,
      eventType: "whitelist_change",
      severity: "info",
      action: "WHITELIST_REMOVED",
      targetId: existing.targetId,
      targetName: existing.targetName,
      reason: `Removed ${existing.targetType} from whitelist`,
    });

    return NextResponse.json({ success: true, message: "Whitelist entry removed" });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
