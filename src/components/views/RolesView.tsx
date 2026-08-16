"use client";

import React from "react";
import { Shield, AlertTriangle, CheckCircle2 } from "lucide-react";

interface RolesViewProps {
  guildId: string;
}

export function RolesView({ guildId }: RolesViewProps) {
  const roles = [
    { name: "Server Owner", members: 1, permissions: ["Administrator", "Manage Guild", "Ban Members"], dangerous: true, isOwner: true },
    { name: "Security Administrator", members: 3, permissions: ["Manage Channels", "Manage Roles", "Kick Members"], dangerous: true, isOwner: false },
    { name: "Moderator", members: 8, permissions: ["Moderate Members", "Manage Messages"], dangerous: false, isOwner: false },
    { name: "Verified Member", members: 8410, permissions: ["Send Messages", "Read History"], dangerous: false, isOwner: false },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Shield className="w-6 h-6 text-cyan-400" /> Roles & Dangerous Permission Audit
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Audit high-risk role permissions (Administrator, Manage Guild, Ban Members) and enforce role hierarchy protection.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map((r, idx) => (
          <div key={idx} className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-white text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400" /> {r.name}
              </div>
              <span className="text-[10px] font-mono text-slate-400 font-bold">{r.members} Members</span>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-mono font-bold text-slate-500 uppercase">Key Permissions</div>
              <div className="flex flex-wrap gap-1.5">
                {r.permissions.map((p) => (
                  <span key={p} className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 border border-slate-700 text-slate-300">
                    {p}
                  </span>
                ))}
              </div>
            </div>

            {r.dangerous && (
              <div className="p-2 rounded bg-amber-950/40 border border-amber-800/60 text-[10px] font-mono text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> High Privilege Role — Protected by /77 Anti-Nuke Engine
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
