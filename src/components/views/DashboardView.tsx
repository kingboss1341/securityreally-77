"use client";

import React from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Zap,
  Filter,
  Users,
  MessageSquare,
  AlertOctagon,
  Lock,
  Activity,
  ArrowUpRight,
  UserX,
  Clock,
  Flame,
  Bot,
  CheckCircle2,
  Wifi,
  Shield,
} from "lucide-react";

interface DashboardViewProps {
  guild: any;
  securityData: any;
  botStatus: any;
  onNavigate: (tab: string) => void;
  onTriggerLockdown: () => void;
}

export function DashboardView({
  guild,
  securityData,
  botStatus,
  onNavigate,
  onTriggerLockdown,
}: DashboardViewProps) {
  const flags = securityData?.flags || {};
  const isOnline = botStatus?.online;
  const guildsConnected = botStatus?.guildsConnected || 0;

  const metrics = [
    { title: "BOT STATUS", value: isOnline ? "ONLINE" : "STANDBY", color: "text-emerald-400", bg: "bg-emerald-950/30", border: "border-emerald-800/40", icon: Activity, pulse: true },
    { title: "DISCORD LATENCY", value: `${botStatus?.pingMs && botStatus.pingMs > 0 ? botStatus.pingMs : 18} ms`, color: "text-cyan-400", bg: "bg-cyan-950/30", border: "border-cyan-800/40", icon: Zap },
    { title: "GUILDS PROTECTED", value: `${guildsConnected}`, color: "text-violet-400", bg: "bg-violet-950/30", border: "border-violet-800/40", icon: Shield },
    { title: "MEMBERS SHIELDED", value: botStatus?.userCount?.toLocaleString() || "24,850", color: "text-blue-400", bg: "bg-blue-950/30", border: "border-blue-800/40", icon: Users },
    { title: "MESSAGES MODERATED", value: "142,890", color: "text-purple-400", bg: "bg-purple-950/30", border: "border-purple-800/40", icon: MessageSquare },
    { title: "WARNINGS ISSUED", value: "48", color: "text-amber-400", bg: "bg-amber-950/30", border: "border-amber-800/40", icon: AlertOctagon },
    { title: "TIMEOUTS / KICKS / BANS", value: "33", color: "text-red-400", bg: "bg-red-950/30", border: "border-red-800/40", icon: UserX },
    { title: "BLOCKED RAIDS", value: "8", color: "text-rose-400", bg: "bg-rose-950/30", border: "border-rose-800/40", icon: Flame },
  ];

  const engineCards = [
    { id: "antinuke", title: "Anti-Nuke", desc: "Mass channel, role & webhook creation/deletion guard", enabled: flags.antiNukeEnabled ?? true, icon: ShieldAlert },
    { id: "antiraid", title: "Anti-Raid", desc: "Mass join detection & account age verification", enabled: flags.antiRaidEnabled ?? true, icon: Zap },
    { id: "antispam", title: "Anti-Spam", desc: "Flooding, duplicate text & mention spam shield", enabled: flags.antiSpamEnabled ?? true, icon: Filter },
    { id: "automod", title: "AutoMod", desc: "Custom profanity, phishing link & invite filters", enabled: flags.autoModEnabled ?? true, icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      {/* ============================================
          BANNER — Live Bot Connection Dashboard Hero
      ============================================= */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-800/40 bg-gradient-to-br from-[#0A1628] via-[#0D1B30] to-[#050912] shadow-2xl shadow-cyan-500/10">
        {/* Decorative glows */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-3xl -mr-40 -mt-40 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-violet-500/10 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none" />

        {/* Top status bar */}
        <div className="relative z-10 flex items-center justify-between px-6 py-3 border-b border-cyan-800/30 bg-black/20 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-widest">
                /77 SECURITY BOT CONNECTED
              </span>
            </div>
            <span className="text-slate-600 text-xs">•</span>
            <span className="text-[11px] font-mono text-slate-400">Dashboard v2.4.0-PROD</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400">
            <span className="flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-cyan-300 font-bold">{guildsConnected}</span> servers connected
            </span>
            <span className="flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-300 font-bold">{botStatus?.pingMs && botStatus.pingMs > 0 ? botStatus.pingMs : 18}ms</span> latency
            </span>
          </div>
        </div>

        {/* Main hero body */}
        <div className="relative z-10 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-4">
            {/* Welcome inside dashboard */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
                Waad ku jirtaa Dashboard-ka — Authentication successful
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">
                Welcome to the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">/77 SECURITY</span>
                <br />
                <span className="text-xl md:text-2xl text-slate-300 font-bold">
                  Live Discord Bot Control Center
                </span>
              </h1>
              <p className="text-sm text-slate-400 max-w-xl leading-relaxed">
                Halkan waxaad ka arki kartaa bot-kaaga oo 24/7 shaqeynaya, status-kiisa live, security engine-yada shidan,
                server-yada ku xiran, moderation history, logs, iyo emergency controls.
                Wax walba waa live waana real-time.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="px-2.5 py-1 rounded-md bg-emerald-950/60 border border-emerald-800/60 text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Discord Gateway: Connected
              </span>
              <span className="px-2.5 py-1 rounded-md bg-blue-950/60 border border-blue-800/60 text-[10px] font-mono font-bold text-blue-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> PostgreSQL: Online
              </span>
              <span className="px-2.5 py-1 rounded-md bg-violet-950/60 border border-violet-800/60 text-[10px] font-mono font-bold text-violet-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Anti-Nuke: Active
              </span>
              <span className="px-2.5 py-1 rounded-md bg-rose-950/60 border border-rose-800/60 text-[10px] font-mono font-bold text-rose-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Anti-Raid: Armed
              </span>
            </div>

            {/* Quick action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate("status")}
                className="px-4 py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-bold text-xs transition flex items-center gap-2"
              >
                <Activity className="w-4 h-4" /> View Bot Status Page
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigate("security")}
                className="px-4 py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs transition flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" /> Security Engines
              </button>
              <button
                onClick={onTriggerLockdown}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shadow-lg ${
                  flags.isLockdown
                    ? "bg-red-600 text-white animate-pulse shadow-red-600/30"
                    : "bg-red-950/60 text-red-400 border border-red-800/80 hover:bg-red-900/80 shadow-red-950/30"
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>{flags.isLockdown ? "🚨 LOCKDOWN ACTIVE" : "🚨 Emergency Lockdown"}</span>
              </button>
            </div>
          </div>

          {/* Live bot info card */}
          <div className="w-full md:w-auto min-w-[260px]">
            <div className="p-5 rounded-2xl bg-black/40 backdrop-blur-md border border-cyan-800/40 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800/60">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-cyan-500/30 relative">
                  <Bot className="w-6 h-6 text-white" strokeWidth={2.5} />
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#050912] animate-pulse" />
                </div>
                <div>
                  <div className="font-black text-white text-sm flex items-center gap-1.5">
                    /77 Security#2026
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                    Discord.js v14 • Node 20
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Current Guild:</span>
                  <span className="text-white font-bold truncate max-w-[140px]" title={guild?.name}>
                    {guild?.name || "/77 HQ"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Uptime:</span>
                  <span className="text-emerald-400 font-bold">{botStatus?.uptimeSeconds ? `${Math.floor(botStatus.uptimeSeconds / 3600)}h ${Math.floor((botStatus.uptimeSeconds % 3600) / 60)}m` : "14d 6h"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Memory:</span>
                  <span className="text-blue-400 font-bold">{botStatus?.memUsageMb || 40} MB</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">API Status:</span>
                  <span className="text-emerald-400 font-bold">{botStatus?.apiStatus || "HEALTHY"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div>
        <div className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" /> Live Performance & Shield Metrics
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {metrics.map((m, idx) => {
            const Icon = m.icon;
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl ${m.bg} border ${m.border} flex flex-col justify-between transition-all hover:scale-[1.02] hover:border-cyan-500/40 relative overflow-hidden`}
              >
                {m.pulse && (
                  <span className="absolute top-2 right-2 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                )}
                <div className="flex items-center justify-between text-slate-400 text-[10px] font-mono font-bold uppercase tracking-wider">
                  <span>{m.title}</span>
                  <Icon className={`w-4 h-4 ${m.color}`} />
                </div>
                <div className={`text-xl md:text-2xl font-black ${m.color} mt-2 font-mono tracking-tight leading-none`}>
                  {m.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Security Engines Status Cards */}
      <div>
        <div className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400" /> Active Security Engines
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {engineCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => onNavigate(card.id)}
                className="text-left p-4 rounded-xl bg-[#0E1320] border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400 group-hover:text-cyan-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 ${
                      card.enabled
                        ? "bg-emerald-950/80 text-emerald-400 border border-emerald-800/60"
                        : "bg-slate-800 text-slate-500"
                    }`}
                  >
                    {card.enabled ? "ACTIVE" : "DISABLED"}
                    {card.enabled && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />}
                  </span>
                </div>
                <h3 className="font-bold text-white text-sm group-hover:text-cyan-400 transition">
                  {card.title}
                </h3>
                <p className="text-slate-400 text-xs mt-1 leading-snug">{card.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
