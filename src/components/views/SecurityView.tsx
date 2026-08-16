"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Zap,
  Filter,
  CheckCircle2,
  Lock,
  Bot,
  Globe,
  Save,
} from "lucide-react";

interface SecurityViewProps {
  guildId: string;
  securityData: any;
  onRefresh: () => void;
  onNavigate: (tab: string) => void;
}

export function SecurityView({
  guildId,
  securityData,
  onRefresh,
  onNavigate,
}: SecurityViewProps) {
  const flags = securityData?.flags || {};
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState({
    antiNukeEnabled: flags.antiNukeEnabled ?? true,
    antiRaidEnabled: flags.antiRaidEnabled ?? true,
    antiSpamEnabled: flags.antiSpamEnabled ?? true,
    antiWebhookEnabled: flags.antiWebhookEnabled ?? true,
    antiBotEnabled: flags.antiBotEnabled ?? true,
    autoModEnabled: flags.autoModEnabled ?? true,
    verificationEnabled: flags.verificationEnabled ?? true,
  });

  const handleToggle = (key: keyof typeof state) => {
    setState((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await fetch(`/api/guilds/${guildId}/security`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flags: state }),
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    { key: "antiNukeEnabled", page: "antinuke", title: "Anti-Nuke Protection", desc: "Prevents mass channel/role/webhook deletion or server nuking.", icon: ShieldAlert, badge: "CRITICAL" },
    { key: "antiRaidEnabled", page: "antiraid", title: "Anti-Raid Shield", desc: "Detects rapid join velocity and new suspicious account spikes.", icon: Zap, badge: "HIGH RISK" },
    { key: "antiSpamEnabled", page: "antispam", title: "Anti-Spam Filter", desc: "Blocks message flooding, mention spam, caps & invite links.", icon: Filter, badge: "ACTIVE" },
    { key: "autoModEnabled", page: "automod", title: "AutoMod Engine", desc: "Custom profanity, blacklisted words & domain link filters.", icon: ShieldCheck, badge: "ACTIVE" },
    { key: "verificationEnabled", page: "verification", title: "Verification Gate", desc: "Requires member button verification before accessing channels.", icon: CheckCircle2, badge: "GATEWAY" },
    { key: "antiBotEnabled", page: "security", title: "Anti-Bot Addition", desc: "Blocks unauthorized bot invites from unverified users.", icon: Bot, badge: "DEFENSE" },
    { key: "antiWebhookEnabled", page: "security", title: "Anti-Webhook Creation", desc: "Monitors and restricts unauthorized webhook creation.", icon: Globe, badge: "DEFENSE" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-cyan-400" /> Security Command Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Toggle global security modules and configure protection sensitivities.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? "Saving..." : "Save Configuration"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((item) => {
          const Icon = item.icon;
          const isEnabled = (state as any)[item.key];
          return (
            <div
              key={item.key}
              className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 hover:border-slate-700 transition flex items-start justify-between gap-4"
            >
              <div className="flex gap-4">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-sm">{item.title}</h3>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-400 border border-cyan-800/50">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs mt-1 max-w-sm">{item.desc}</p>
                  <button
                    onClick={() => onNavigate(item.page)}
                    className="mt-3 text-[11px] font-mono font-bold text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    Configure Thresholds →
                  </button>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                onClick={() => handleToggle(item.key as any)}
                className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                  isEnabled ? "bg-cyan-500" : "bg-slate-800"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    isEnabled ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
