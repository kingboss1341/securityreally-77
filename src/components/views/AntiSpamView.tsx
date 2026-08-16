"use client";

import React, { useState } from "react";
import { Filter, Save, MessageSquare } from "lucide-react";

interface AntiSpamViewProps {
  guildId: string;
  securityData: any;
  onRefresh: () => void;
}

export function AntiSpamView({ guildId, securityData, onRefresh }: AntiSpamViewProps) {
  const spam = securityData?.antiSpam || {};
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    maxMessagesPerWindow: spam.maxMessagesPerWindow ?? 5,
    spamWindowSeconds: spam.spamWindowSeconds ?? 5,
    maxMentions: spam.maxMentions ?? 5,
    maxEmojis: spam.maxEmojis ?? 10,
    maxCapsPercentage: spam.maxCapsPercentage ?? 70,
    blockInvites: spam.blockInvites ?? true,
    blockLinks: spam.blockLinks ?? false,
    spamAction: spam.spamAction || "timeout",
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
        body: JSON.stringify({ antiSpam: form }),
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
            <Filter className="w-6 h-6 text-purple-400" /> Anti-Spam Engine Settings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Prevent message flooding, caps spam, emoji abuse, mass mentions, and unauthorized invites.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? "Saving..." : "Save Anti-Spam Rules"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { key: "maxMessagesPerWindow", label: "Max Messages Per Window", desc: "Flood threshold count" },
          { key: "spamWindowSeconds", label: "Spam Window (Seconds)", desc: "Sliding time window" },
          { key: "maxMentions", label: "Max Mentions Per Message", desc: "Mention count limit" },
          { key: "maxEmojis", label: "Max Emojis Per Message", desc: "Emoji count limit" },
          { key: "maxCapsPercentage", label: "Max Caps Percentage (%)", desc: "Capital letters percentage threshold" },
        ].map((item) => (
          <div key={item.key} className="p-4 rounded-xl bg-[#0E1320] border border-slate-800 space-y-2">
            <label className="text-xs font-bold text-white block">{item.label}</label>
            <p className="text-[11px] text-slate-400">{item.desc}</p>
            <input
              type="number"
              value={(form as any)[item.key]}
              onChange={(e) => handleChange(item.key, parseInt(e.target.value, 10))}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-purple-400 font-mono font-bold focus:border-cyan-500 focus:outline-none"
            />
          </div>
        ))}
      </div>

      {/* Toggles and Spam Action */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Content Filters</h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs text-slate-300 font-semibold">Block Discord Invite Links</span>
              <input
                type="checkbox"
                checked={form.blockInvites}
                onChange={(e) => handleChange("blockInvites", e.target.checked)}
                className="w-4 h-4 rounded text-cyan-500 focus:ring-0 accent-cyan-500"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs text-slate-300 font-semibold">Block External Web Links</span>
              <input
                type="checkbox"
                checked={form.blockLinks}
                onChange={(e) => handleChange("blockLinks", e.target.checked)}
                className="w-4 h-4 rounded text-cyan-500 focus:ring-0 accent-cyan-500"
              />
            </label>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Automated Enforcement Action</h3>
          <select
            value={form.spamAction}
            onChange={(e) => handleChange("spamAction", e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none"
          >
            <option value="delete">Delete Message Only</option>
            <option value="warn">Warn & Delete Message</option>
            <option value="timeout">Timeout Member (15 mins)</option>
            <option value="kick">Kick Member</option>
            <option value="ban">Ban Member</option>
          </select>
        </div>
      </div>
    </div>
  );
}
