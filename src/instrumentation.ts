// Server-side instrumentation: runs once when Next.js boots
// Ensures Discord bot initializes at startup, not only when API routes are first hit.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Import the global bot instance to trigger its singleton constructor
    await import("./lib/discord-bot").then(({ globalBotInstance }) => {
      console.log("[77 SECURITY] Bot client initialized via Next.js instrumentation.");
      return globalBotInstance;
    });

    // Also seed the database with default configuration & sample guild data
    await import("./db/seed").then(({ seedDatabase }) => seedDatabase()).catch((err) => {
      console.error("Seeding error (non-fatal):", err);
    });
  }
}
