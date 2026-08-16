"use client";

import React from "react";
import { Hash, Lock, Volume2, ShieldCheck } from "lucide-react";

interface ChannelsViewProps {
  guildId: string;
}

export function ChannelsView({ guildId }: ChannelsViewProps) {
  const channels = [
    { name: "general-chat", type: "text", slowmode: "5s", locked: false, category: "Text Channels" },
    { name: "announcements", type: "text", slowmode: "Off", locked: true, category: "Information" },
    { name: "security-logs", type: "text", slowmode: "Off", locked: true, category: "Security" },
    { name: "verification", type: "text", slowmode: "Off", locked: false, category: "Gateway" },
    { name: "General Voice", type: "voice", slowmode: "Off", locked: false, category: "Voice" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Hash className="w-6 h-6 text-cyan-400" /> Channel Security Audit & Slowmode Control
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor channel lock states, apply slowmode limits, and protect critical log channels.
          </p>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase">
                <th className="py-2.5 px-3">Channel Name</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Slowmode</th>
                <th className="py-2.5 px-3">Lock Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {channels.map((c, idx) => (
                <tr key={idx} className="hover:bg-slate-900/50">
                  <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                    {c.type === "voice" ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <Hash className="w-4 h-4 text-cyan-400" />}
                    #{c.name}
                  </td>
                  <td className="py-3 px-3 uppercase text-[10px] text-slate-400">{c.type}</td>
                  <td className="py-3 px-3 text-slate-300">{c.category}</td>
                  <td className="py-3 px-3 text-cyan-300 font-bold">{c.slowmode}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        c.locked
                          ? "bg-amber-950 text-amber-400 border border-amber-800"
                          : "bg-emerald-950 text-emerald-400 border border-emerald-800"
                      }`}
                    >
                      {c.locked ? "LOCKED" : "OPEN"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
