"use client";

import React from "react";
import { Server, ShieldCheck, ArrowRight, Lock } from "lucide-react";

interface ServersViewProps {
  guilds: any[];
  selectedGuild: any;
  onSelectGuild: (guild: any) => void;
  onNavigate: (tab: string) => void;
}

export function ServersView({
  guilds,
  selectedGuild,
  onSelectGuild,
  onNavigate,
}: ServersViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Server className="w-6 h-6 text-cyan-400" /> Protected Servers Index
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Select a Discord guild to configure security modules, moderation history, and automated shields.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {guilds.map((g) => {
          const isSelected = selectedGuild?.id === g.id;
          return (
            <div
              key={g.id}
              onClick={() => {
                onSelectGuild(g);
                onNavigate("dashboard");
              }}
              className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-4 group ${
                isSelected
                  ? "bg-gradient-to-br from-cyan-950/40 via-slate-900 to-[#0E1320] border-cyan-500 shadow-xl shadow-cyan-500/10"
                  : "bg-[#0E1320] border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center font-bold text-cyan-400 text-lg">
                  {g.icon ? <img src={g.icon} alt={g.name} className="w-full h-full object-cover" /> : g.name.substring(0, 2)}
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base group-hover:text-cyan-400 transition">
                    {g.name}
                  </h3>
                  <div className="text-[11px] text-slate-400 font-mono">ID: {g.id}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
                <span className="flex items-center gap-1.5 text-emerald-400 font-mono font-bold">
                  <ShieldCheck className="w-4 h-4" /> 24/7 Shield Active
                </span>
                <span className="text-cyan-400 group-hover:translate-x-1 transition font-bold flex items-center gap-1">
                  Manage Server <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
