"use client";

import React, { useState } from "react";
import { Terminal, Play, CheckCircle2, CornerDownLeft } from "lucide-react";

interface CommandsViewProps {
  guildId: string;
}

export function CommandsView({ guildId }: CommandsViewProps) {
  const [selectedCmd, setSelectedCmd] = useState("warn");
  const [targetTag, setTargetTag] = useState("Offender#9999");
  const [reason, setReason] = useState("Violated server safety policy");
  const [duration, setDuration] = useState("15");
  const [logs, setLogs] = useState<string[]>([
    "[/77 SECURITY INTERACTIVE TERMINAL INITIALIZED]",
    "Type or select a slash command to simulate live execution...",
  ]);
  const [executing, setExecuting] = useState(false);

  const commandList = [
    { name: "warn", desc: "Issue official violation warning to user", category: "Moderation" },
    { name: "timeout", desc: "Temporarily mute and restrict member", category: "Moderation" },
    { name: "kick", desc: "Remove member from server", category: "Moderation" },
    { name: "ban", desc: "Permanently ban user from guild", category: "Moderation" },
    { name: "purge", desc: "Mass delete messages in channel", category: "Moderation" },
    { name: "lockdown", desc: "Toggle emergency server lockdown", category: "Security" },
    { name: "setup", desc: "Run automated security setup wizard", category: "System" },
    { name: "security", desc: "Display current guild security state", category: "Security" },
    { name: "whitelist", desc: "View or add whitelisted entities", category: "Security" },
    { name: "serverinfo", desc: "Display server security audit summary", category: "Info" },
  ];

  const handleExecute = async () => {
    setExecuting(true);
    setLogs((prev) => [...prev, `\n> /${selectedCmd} target:${targetTag} reason:"${reason}"`]);

    try {
      const res = await fetch("/api/commands/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          command: selectedCmd,
          guildId,
          args: { targetTag, reason, duration },
        }),
      });

      const data = await res.json();
      if (data.output) {
        setLogs((prev) => [...prev, data.output]);
      } else {
        setLogs((prev) => [...prev, `[SUCCESS] Command /${selectedCmd} executed.`]);
      }
    } catch (err) {
      setLogs((prev) => [...prev, `[ERROR] Failed to execute command: ${(err as Error).message}`]);
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Terminal className="w-6 h-6 text-cyan-400" /> Slash Command Executor & Tester
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Test and run Discord v14 slash commands directly against the /77 SECURITY bot engine.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Command Selector */}
        <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Slash Command Index</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {commandList.map((cmd) => (
              <button
                key={cmd.name}
                onClick={() => setSelectedCmd(cmd.name)}
                className={`w-full text-left p-2.5 rounded-xl border text-xs transition ${
                  selectedCmd === cmd.name
                    ? "bg-cyan-500/20 text-cyan-400 border-cyan-500 font-bold"
                    : "bg-slate-900/60 text-slate-300 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="font-mono font-bold flex items-center justify-between">
                  <span>/{cmd.name}</span>
                  <span className="text-[10px] text-slate-500">{cmd.category}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">{cmd.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Console & Execution Parameters */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Execution Arguments for /{selectedCmd}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">Target User</label>
                <input
                  type="text"
                  value={targetTag}
                  onChange={(e) => setTargetTag(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">Reason</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <button
              onClick={handleExecute}
              disabled={executing}
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20 transition"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{executing ? "Executing..." : `Execute /${selectedCmd}`}</span>
            </button>
          </div>

          {/* Interactive Console Terminal Output */}
          <div className="p-4 rounded-2xl bg-[#070A10] border border-slate-800 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between text-[10px] text-slate-500 pb-2 border-b border-slate-800">
              <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
                <Terminal className="w-3.5 h-3.5" /> DISCORD BOT CONSOLE STDOUT
              </span>
              <button
                onClick={() => setLogs(["[/77 SECURITY TERMINAL CLEARED]"])}
                className="hover:text-white"
              >
                Clear Console
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-1 text-slate-300">
              {logs.map((line, idx) => (
                <div key={idx} className={line.startsWith(">") ? "text-cyan-400 font-bold" : "text-emerald-400"}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
