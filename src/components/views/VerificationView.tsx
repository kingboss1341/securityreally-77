"use client";

import React, { useState } from "react";
import { CheckCircle2, Save, ShieldCheck, Check } from "lucide-react";

interface VerificationViewProps {
  guildId: string;
  securityData: any;
  onRefresh: () => void;
}

export function VerificationView({ guildId, securityData, onRefresh }: VerificationViewProps) {
  const verif = securityData?.verification || {};
  const [loading, setLoading] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);
  const [form, setForm] = useState({
    channelId: verif.channelId || "999444555666777",
    roleId: verif.roleId || "333444555666777",
    minAccountAgeDays: verif.minAccountAgeDays ?? 3,
    requireCaptcha: verif.requireCaptcha ?? true,
    welcomeMessage: verif.welcomeMessage || "Welcome to the server! Click the verify button below to complete verification and unlock access.",
  });

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await fetch(`/api/guilds/${guildId}/verification`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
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
            <CheckCircle2 className="w-6 h-6 text-cyan-400" /> Verification Gateway System
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure member verification role, gate channel, account age constraints, and interactive verification button.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? "Saving..." : "Save Verification Settings"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Settings Form */}
        <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Verification Configuration</h3>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Verification Channel ID</label>
            <input
              type="text"
              value={form.channelId}
              onChange={(e) => handleChange("channelId", e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Verified Role ID</label>
            <input
              type="text"
              value={form.roleId}
              onChange={(e) => handleChange("roleId", e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Minimum Account Age Requirement (Days)</label>
            <input
              type="number"
              value={form.minAccountAgeDays}
              onChange={(e) => handleChange("minAccountAgeDays", parseInt(e.target.value, 10))}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Welcome Embed Message</label>
            <textarea
              value={form.welcomeMessage}
              onChange={(e) => handleChange("welcomeMessage", e.target.value)}
              rows={3}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Live Discord Verification Component Preview */}
        <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">
            Live Discord Component Preview
          </h3>

          <div className="p-4 rounded-xl bg-[#2B2D31] border border-slate-700/80 space-y-3 font-sans">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-cyan-600 flex items-center justify-center font-bold text-white text-xs">
                77
              </div>
              <div>
                <span className="font-bold text-white text-xs">/77 SECURITY Bot</span>
                <span className="ml-2 px-1.5 py-0.5 rounded bg-[#5865F2] text-white text-[9px] font-bold">BOT</span>
              </div>
            </div>

            {/* Discord Embed Box */}
            <div className="p-4 rounded-lg bg-[#1E1F22] border-l-4 border-cyan-400 space-y-2">
              <div className="font-bold text-white text-sm flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" /> Server Member Verification Gate
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{form.welcomeMessage}</p>
              <div className="text-[10px] text-slate-400 font-mono">
                Min Account Age: {form.minAccountAgeDays} Days
              </div>
            </div>

            {/* Verification Interactive Button */}
            <div className="pt-1">
              <button
                onClick={() => {
                  setVerifiedSuccess(true);
                  setTimeout(() => setVerifiedSuccess(false), 4000);
                }}
                className="px-4 py-2 rounded-md bg-[#248046] hover:bg-[#1a6337] text-white text-xs font-bold transition flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" /> Verify Account
              </button>
            </div>

            {verifiedSuccess && (
              <div className="p-2.5 rounded bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                <Check className="w-4 h-4" /> Verification Granted! Verified role assigned successfully.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
