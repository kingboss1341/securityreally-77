"use client";

import React, { useState } from "react";
import { ShieldAlert, Save, AlertTriangle, Bot, Radio, Hash, ShieldCheck } from "lucide-react";

interface AntiNukeViewProps {
  guildId: string;
  securityData: any;
  onRefresh: () => void;
}

const punishmentOptions = [
  { id: "warn", label: "Warn User", detail: "Create warning case only" },
  { id: "revoke_roles", label: "Clear Dangerous Roles", detail: "Remove Administrator / dangerous roles" },
  { id: "timeout", label: "24h Timeout", detail: "Temporarily restrict member" },
  { id: "kick", label: "Kick", detail: "Remove member from guild" },
  { id: "ban", label: "Permanent Ban", detail: "Ban member from guild" },
  { id: "lockdown", label: "Server Lockdown", detail: "Enable emergency protection" },
];

export function AntiNukeView({ guildId, securityData, onRefresh }: AntiNukeViewProps) {
  const nuke = securityData?.antiNuke || {};
  const generalSettings = securityData?.settings || {};
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    maxChannelDeletions: nuke.maxChannelDeletions ?? 1,
    maxChannelCreations: nuke.maxChannelCreations ?? 5,
    maxRoleDeletions: nuke.maxRoleDeletions ?? 1,
    maxRoleCreations: nuke.maxRoleCreations ?? 5,
    maxWebhookCreations: nuke.maxWebhookCreations ?? 1,
    maxBans: nuke.maxBans ?? 2,
    maxKicks: nuke.maxKicks ?? 2,
    timeWindowSeconds: nuke.timeWindowSeconds ?? 10,
    actionOnTrigger: nuke.actionOnTrigger || "ban",
    botAddAction: nuke.botAddAction || "kick",
    notifyOwner: nuke.notifyOwner ?? true,
  });

  const handleChange = (field: string, value: any) => {
    setSaved(false);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/guilds/${guildId}/security`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ antiNuke: form }),
      });
      if (!res.ok) throw new Error("Could not save Anti-Nuke configuration");
      setSaved(true);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-red-500" /> Anti-Nuke & Anti-Bot Configuration
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Detect destructive Discord actions, remove unauthorized bots, then apply the exact punishment policy you choose.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs font-mono text-emerald-400">✓ Rules saved and active</span>}
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? "Saving..." : "Save Security Rules"}</span>
          </button>
        </div>
      </div>

      {/* Real-time log destination */}
      <div className="p-4 rounded-xl bg-cyan-950/25 border border-cyan-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-cyan-200 text-sm">Real-Time Security Log Channel</div>
            <p className="text-xs text-slate-400 mt-1">
              The bot posts every Anti-Nuke, Anti-Bot, Anti-Raid, Anti-Spam, AutoMod, and moderation result here.
            </p>
          </div>
        </div>
        <div className="px-3 py-2 rounded-lg bg-slate-950/70 border border-slate-700 text-xs font-mono text-cyan-300 flex items-center gap-2">
          <Hash className="w-4 h-4" />
          {generalSettings.securityLogChannel ? `77-security-logs • ${generalSettings.securityLogChannel}` : "Auto-creating 77-security-logs..."}
        </div>
      </div>

      {/* Threshold Grid */}
      <div>
        <div className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest mb-3">Detection Thresholds</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { key: "maxChannelDeletions", label: "Max Channel Deletions", desc: "Channels deleted within window" },
            { key: "maxChannelCreations", label: "Max Channel Creations", desc: "Channels created within window" },
            { key: "maxRoleDeletions", label: "Max Role Deletions", desc: "Roles deleted within window" },
            { key: "maxRoleCreations", label: "Max Role Creations", desc: "Roles created within window" },
            { key: "maxWebhookCreations", label: "Max Webhook Changes", desc: "Webhook creates/deletes within window" },
            { key: "maxBans", label: "Max Bans Executed", desc: "Member bans within window" },
            { key: "maxKicks", label: "Max Kicks Executed", desc: "Member kicks within window" },
            { key: "timeWindowSeconds", label: "Time Window (Seconds)", desc: "Sliding detection window" },
          ].map((item) => (
            <div key={item.key} className="p-4 rounded-xl bg-[#0E1320] border border-slate-800 space-y-2">
              <label className="text-xs font-bold text-white block">{item.label}</label>
              <p className="text-[11px] text-slate-400">{item.desc}</p>
              <input
                type="number"
                min="1"
                value={(form as any)[item.key]}
                onChange={(e) => handleChange(item.key, Math.max(1, parseInt(e.target.value || "1", 10)))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-cyan-400 font-mono font-bold focus:border-cyan-500 focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* General Anti-Nuke selector */}
      <div className="p-6 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" /> General Anti-Nuke Punishment
        </h3>
        <p className="text-xs text-slate-400">
          This punishment applies when an unwhitelisted executor triggers channel, role, webhook, ban, kick, or server change limits.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {punishmentOptions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleChange("actionOnTrigger", action.id)}
              className={`p-3 rounded-xl border text-left transition ${
                form.actionOnTrigger === action.id
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500 shadow-md shadow-cyan-500/10"
                  : "bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="text-xs font-bold">{action.label}</div>
              <div className="text-[10px] mt-1 opacity-75">{action.detail}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Specific bot-add selector */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-violet-950/25 to-[#0E1320] border border-violet-800/50 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-300">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Unauthorized Bot Addition Punishment</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              When an unwhitelisted user adds a bot, /77 SECURITY first tries to remove the newly added bot, then applies this chosen punishment to the inviter.
              Discord owner and whitelisted users/roles are never punished.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {punishmentOptions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleChange("botAddAction", action.id)}
              className={`p-3 rounded-xl border text-left transition ${
                form.botAddAction === action.id
                  ? "bg-violet-500/20 text-violet-200 border-violet-400 shadow-md shadow-violet-500/10"
                  : "bg-slate-900/80 text-slate-400 border-slate-800 hover:border-violet-700"
              }`}
            >
              <div className="text-xs font-bold flex items-center gap-1.5">
                {form.botAddAction === action.id && <ShieldCheck className="w-3.5 h-3.5 text-violet-300" />}
                {action.label}
              </div>
              <div className="text-[10px] mt-1 opacity-75">{action.detail}</div>
            </button>
          ))}
        </div>

        <div className="p-3 rounded-lg bg-black/20 border border-violet-900/40 text-[11px] text-violet-200 font-mono">
          Selected anti-bot punishment: <strong className="uppercase">{form.botAddAction.replace("_", " ")}</strong>
        </div>
      </div>
    </div>
  );
}
