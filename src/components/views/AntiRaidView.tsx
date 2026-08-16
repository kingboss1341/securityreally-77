"use client";

import React, { useState } from "react";
import { Zap, Save, Users, Clock, ShieldAlert } from "lucide-react";

interface AntiRaidViewProps {
  guildId: string;
  securityData: any;
  onRefresh: () => void;
}

export function AntiRaidView({ guildId, securityData, onRefresh }: AntiRaidViewProps) {
  const raid = securityData?.antiRaid || {};
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    maxJoinsPerWindow: raid.maxJoinsPerWindow ?? 5,
    joinWindowSeconds: raid.joinWindowSeconds ?? 10,
    minAccountAgeDays: raid.minAccountAgeDays ?? 3,
    suspiciousAccountHandling: raid.suspiciousAccountHandling || "verification",
    raidAction: raid.raidAction || "lockdown",
    autoLockdownOnRaid: raid.autoLockdownOnRaid ?? true,
  });

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await fetch(`/api/guilds/${guildId}/security`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ antiRaid: form }),
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-6 h-6 text-amber-400" /> Anti-Raid Shield Configuration
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Detect mass join floods, filter alt/bot accounts, and trigger automated server containment.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? "Saving..." : "Save Anti-Raid Settings"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#0E1320] border border-slate-800 space-y-2">
          <label className="text-xs font-bold text-white block">Max Joins Per Window</label>
          <p className="text-[11px] text-slate-400">Join count triggering raid state</p>
          <input
            type="number"
            value={form.maxJoinsPerWindow}
            onChange={(e) => handleChange("maxJoinsPerWindow", parseInt(e.target.value, 10))}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-amber-400 font-mono font-bold focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="p-4 rounded-xl bg-[#0E1320] border border-slate-800 space-y-2">
          <label className="text-xs font-bold text-white block">Join Window (Seconds)</label>
          <p className="text-[11px] text-slate-400">Sliding time window for velocity check</p>
          <input
            type="number"
            value={form.joinWindowSeconds}
            onChange={(e) => handleChange("joinWindowSeconds", parseInt(e.target.value, 10))}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-amber-400 font-mono font-bold focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="p-4 rounded-xl bg-[#0E1320] border border-slate-800 space-y-2">
          <label className="text-xs font-bold text-white block">Min Account Age (Days)</label>
          <p className="text-[11px] text-slate-400">Accounts younger than this are flagged</p>
          <input
            type="number"
            value={form.minAccountAgeDays}
            onChange={(e) => handleChange("minAccountAgeDays", parseInt(e.target.value, 10))}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-amber-400 font-mono font-bold focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-cyan-400" /> Raid Action & Lockdown Policy
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">Raid Action</label>
            <select
              value={form.raidAction}
              onChange={(e) => handleChange("raidAction", e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
            >
              <option value="verification">Force Verification Requirement</option>
              <option value="kick">Kick Suspicious Joiners</option>
              <option value="ban">Ban Raid Participants</option>
              <option value="lockdown">Trigger Server Lockdown</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">Suspicious Account Action</label>
            <select
              value={form.suspiciousAccountHandling}
              onChange={(e) => handleChange("suspiciousAccountHandling", e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
            >
              <option value="verification">Isolate in Verification Channel</option>
              <option value="kick">Kick Instantly</option>
              <option value="ban">Ban Instantly</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
