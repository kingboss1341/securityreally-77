"use client";

import React, { useState } from "react";
import { Settings, Save, Hash, Shield } from "lucide-react";

interface SettingsViewProps {
  guildId: string;
  securityData: any;
  onRefresh: () => void;
}

export function SettingsView({ guildId, securityData, onRefresh }: SettingsViewProps) {
  const settings = securityData?.settings || {};
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    prefix: settings.prefix || "/",
    securityRole: settings.securityRole || "Security Admin",
    modRole: settings.modRole || "Moderator",
    securityLogChannel: settings.securityLogChannel || "#security-logs",
    modLogChannel: settings.modLogChannel || "#mod-logs",
    raidLogChannel: settings.raidLogChannel || "#raid-alerts",
  });

  const handleSave = async () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onRefresh();
    }, 500);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Settings className="w-6 h-6 text-cyan-400" /> Guild Settings & Log Routing
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure bot prefix, designated log channels, and moderation role assignments.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? "Saving..." : "Save Settings"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" /> General Configuration
          </h3>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Bot Command Prefix</label>
            <input
              type="text"
              value={form.prefix}
              onChange={(e) => setForm({ ...form, prefix: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Security Lead Role Name/ID</label>
            <input
              type="text"
              value={form.securityRole}
              onChange={(e) => setForm({ ...form, securityRole: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Moderator Role Name/ID</label>
            <input
              type="text"
              value={form.modRole}
              onChange={(e) => setForm({ ...form, modRole: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Hash className="w-4 h-4 text-cyan-400" /> Designated Log Channels
          </h3>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Security Audit Log Channel</label>
            <input
              type="text"
              value={form.securityLogChannel}
              onChange={(e) => setForm({ ...form, securityLogChannel: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Moderation Log Channel</label>
            <input
              type="text"
              value={form.modLogChannel}
              onChange={(e) => setForm({ ...form, modLogChannel: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Raid Alerts Channel</label>
            <input
              type="text"
              value={form.raidLogChannel}
              onChange={(e) => setForm({ ...form, raidLogChannel: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-rose-400 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
