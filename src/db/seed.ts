import { db } from "./index";
import { guilds } from "./schema";

/**
 * The production bot must never create fictional/demo Discord guilds.
 * Authorized guild configuration is created by SecurityBotClient after it
 * connects to /77 or WADAJIR DEVELOPERS.
 */
export async function seedDatabase() {
  try {
    const existingGuilds = await db.select({ id: guilds.id }).from(guilds).limit(1);
    if (existingGuilds.length === 0) {
      console.log("[77 SECURITY] Database ready. Waiting for the authorized Discord bot guild sync.");
    }
  } catch (error) {
    console.error("[77 SECURITY] Database initialization check failed:", error);
  }
}
