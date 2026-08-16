"use client";

import React, { useState } from "react";
import { Users, ShieldAlert, ShieldCheck, UserX, Clock, Search } from "lucide-react";

interface MembersViewProps {
  guildId: string;
}

export function MembersView({ guildId }: MembersViewProps) {
  const [search, setSearch] = useState("");

  const sampleMembers = [
    { id: "123456789012345678", name: "Commander Cyber", tag: "Commander#0001", role: "Owner", risk: "LOW", ageDays: 1420, verified: true },
    { id: "888111222333444555", name: "SecurityLead", tag: "SecurityLead#1010", role: "Admin", risk: "LOW", ageDays: 890, verified: true },
    { id: "555444333222111000", name: "UserTest", tag: "UserTest#5678", role: "Member", risk: "MEDIUM", ageDays: 12, verified: true },
    { id: "999888777666555444", name: "SuspiciousBotJoiner", tag: "Suspicious#4040", role: "Unverified", risk: "HIGH", ageDays: 0.5, verified: false },
  ];

  const filtered = sampleMembers.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) || m.tag.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Users className="w-6 h-6 text-cyan-400" /> Member Roster & Account Risk Scanner
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor member join ages, verification status, and flag suspicious bot accounts.
          </p>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#0E1320] border border-slate-800 flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Filter members by name, tag or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-xs text-white focus:outline-none"
        />
      </div>

      <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase">
                <th className="py-2.5 px-3">Member</th>
                <th className="py-2.5 px-3">Discord ID</th>
                <th className="py-2.5 px-3">Account Age</th>
                <th className="py-2.5 px-3">Verification</th>
                <th className="py-2.5 px-3">Risk Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-900/50">
                  <td className="py-3 px-3">
                    <div className="font-bold text-white">{m.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{m.tag}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-400">{m.id}</td>
                  <td className="py-3 px-3 font-mono text-slate-300">{m.ageDays} Days</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        m.verified
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : "bg-amber-950 text-amber-400 border border-amber-800"
                      }`}
                    >
                      {m.verified ? "VERIFIED" : "UNVERIFIED"}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        m.risk === "HIGH"
                          ? "bg-red-950 text-red-400 border border-red-800"
                          : m.risk === "MEDIUM"
                          ? "bg-amber-950 text-amber-400 border border-amber-800"
                          : "bg-cyan-950 text-cyan-400 border border-cyan-800"
                      }`}
                    >
                      {m.risk} RISK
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
