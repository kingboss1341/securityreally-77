import { NextResponse } from "next/server";
import { db } from "@/db";
import { sql } from "drizzle-orm";
import { globalBotInstance } from "@/lib/discord-bot";

export async function GET() {
  try {
    // Check DB
    await db.execute(sql`SELECT 1`);
    const botStatus = globalBotInstance.getStatus();

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      service: "/77 SECURITY Platform",
      uptime: process.uptime(),
      bot: botStatus,
      database: "connected",
    });
  } catch (error) {
    return NextResponse.json(
      { status: "unhealthy", error: (error as Error).message },
      { status: 500 }
    );
  }
}
