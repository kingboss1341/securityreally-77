import { NextResponse } from "next/server";
import { toggleServerLockdown } from "@/lib/security-service";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const { guildId } = await params;
    const body = await request.json();
    const { activate = true, activatedBy = "Dashboard Administrator" } = body;

    const res = await toggleServerLockdown(guildId, activate, activatedBy);

    return NextResponse.json({
      success: true,
      isLockdown: res.isLockdown,
      message: res.isLockdown
        ? "🚨 EMERGENCY LOCKDOWN ACTIVATED! Server security level escalated to MAXIMUM."
        : "✅ EMERGENCY LOCKDOWN CLEARED. Normal server operations restored.",
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
