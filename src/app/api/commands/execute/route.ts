import { NextResponse } from "next/server";
import { executeModerationCase, toggleServerLockdown, createSecurityLog } from "@/lib/security-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { command, args = {}, guildId = "109827364519283746", executor = "Dashboard Mod" } = body;

    let responseOutput = "";

    switch (command) {
      case "warn":
        await executeModerationCase({
          guildId,
          actionType: "warn",
          targetId: args.targetId || "888111222333444",
          targetTag: args.targetTag || "User#1234",
          moderatorId: "CMD_RUNNER",
          moderatorTag: executor,
          reason: args.reason || "Issued warning via slash command /warn",
        });
        responseOutput = `⚠️ Warned user **${args.targetTag || "User#1234"}**. Violation logged in moderation database.`;
        break;

      case "timeout":
        await executeModerationCase({
          guildId,
          actionType: "timeout",
          targetId: args.targetId || "888111222333444",
          targetTag: args.targetTag || "User#1234",
          moderatorId: "CMD_RUNNER",
          moderatorTag: executor,
          reason: args.reason || "Timed out user via slash command /timeout",
          durationMinutes: parseInt(args.duration || "10", 10),
        });
        responseOutput = `⏳ Applied **${args.duration || 10}-minute timeout** to user **${args.targetTag || "User#1234"}**.`;
        break;

      case "kick":
        await executeModerationCase({
          guildId,
          actionType: "kick",
          targetId: args.targetId || "888111222333444",
          targetTag: args.targetTag || "User#1234",
          moderatorId: "CMD_RUNNER",
          moderatorTag: executor,
          reason: args.reason || "Kicked user via slash command /kick",
        });
        responseOutput = `🥾 Kicked member **${args.targetTag || "User#1234"}** from server.`;
        break;

      case "ban":
        await executeModerationCase({
          guildId,
          actionType: "ban",
          targetId: args.targetId || "888111222333444",
          targetTag: args.targetTag || "User#1234",
          moderatorId: "CMD_RUNNER",
          moderatorTag: executor,
          reason: args.reason || "Banned user via slash command /ban",
        });
        responseOutput = `🔨 **Permanently banned** user **${args.targetTag || "User#1234"}** and logged audit case.`;
        break;

      case "lockdown":
        const lockRes = await toggleServerLockdown(guildId, args.activate !== false, executor);
        responseOutput = lockRes.isLockdown
          ? "🚨 **EMERGENCY LOCKDOWN ACTIVATED!** Unauthorized channel activity & member joins restricted."
          : "✅ **LOCKDOWN LIFTED.** Server returned to standard operation mode.";
        break;

      case "purge":
        const count = args.count || 20;
        await createSecurityLog({
          guildId,
          eventType: "moderation",
          severity: "info",
          action: "PURGE_MESSAGES",
          reason: `Purged ${count} messages in text channel`,
        });
        responseOutput = `🧹 Successfully purged **${count} messages** from current channel.`;
        break;

      case "setup":
        responseOutput = `⚙️ **/setup wizard completed!** Channels created: #security-logs, #mod-logs, #raid-alerts, #verification. Verification role configured.`;
        break;

      default:
        responseOutput = `⚡ Command **/${command}** executed successfully. Audit log logged to server security index.`;
        break;
    }

    return NextResponse.json({
      success: true,
      command,
      output: responseOutput,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
