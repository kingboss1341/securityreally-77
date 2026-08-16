import { NextResponse } from "next/server";
import { db } from "@/db";
import { verificationConfigs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createSecurityLog, ensureDbInitialized } from "@/lib/security-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    await ensureDbInitialized();
    const { guildId } = await params;

    const [conf] = await db
      .select()
      .from(verificationConfigs)
      .where(eq(verificationConfigs.guildId, guildId));

    return NextResponse.json({ config: conf || {} });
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

    await db
      .insert(verificationConfigs)
      .values({ guildId, ...body, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: verificationConfigs.guildId,
        set: { ...body, updatedAt: new Date() },
      });

    await createSecurityLog({
      guildId,
      eventType: "verification",
      severity: "info",
      action: "VERIFICATION_CONFIG_UPDATED",
      reason: "Verification requirements updated via dashboard",
    });

    return NextResponse.json({ success: true, message: "Verification configuration saved" });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
