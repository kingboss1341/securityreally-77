"use client";

import React, { useState } from "react";
import {
  Server,
  Bell,
  Activity,
  User as UserIcon,
  ChevronDown,
  ShieldCheck,
  AlertTriangle,
  X,
  LogOut,
  ExternalLink,
} from "lucide-react";

interface Guild {
  id: string;
  name: string;
  icon: string | null;
  isBotPresent: boolean;
}

interface User {
  id: string;
  username: string;
  global_name?: string;
  avatar?: string | null;
  isDemo?: boolean;
}

interface NavbarProps {
  guilds: Guild[];
  selectedGuild: Guild | null;
  onSelectGuild: (guild: Guild) => void;
  user: User | null;
  pingMs: number;
  alerts: Array<{ id: string; title: string; desc: string; severity: string; time: string }>;
  onClearAlerts: () => void;
}

export function Navbar({
  guilds,
  selectedGuild,
  onSelectGuild,
  user,
  pingMs,
  alerts,
  onClearAlerts,
}: NavbarProps) {
  const [showServerDropdown, setShowServerDropdown] = useState(false);
  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  return (
    <header className="h-16 bg-[#0E131F]/90 backdrop-blur border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-10">
      {/* Left: Server Switcher */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            onClick={() => setShowServerDropdown(!showServerDropdown)}
            className="flex items-center gap-3 bg-slate-900/90 border border-slate-700/80 hover:border-slate-600 px-3 py-1.5 rounded-lg text-slate-200 transition-all text-xs font-semibold"
          >
            <div className="w-6 h-6 rounded-md bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center text-xs font-bold text-cyan-400">
              {selectedGuild?.icon ? (
                <img src={selectedGuild.icon} alt={selectedGuild.name} className="w-full h-full object-cover" />
              ) : (
                selectedGuild?.name.substring(0, 2).toUpperCase() || "77"
              )}
            </div>
            <span className="max-w-[160px] truncate">{selectedGuild?.name || "Select Discord Guild"}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showServerDropdown && (
            <div className="absolute left-0 mt-2 w-64 bg-[#0F1623] border border-slate-800 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="text-[10px] font-bold font-mono text-slate-500 px-2 py-1 uppercase">
                Protected Discord Guilds ({guilds.length})
              </div>
              <div className="space-y-1 mt-1 max-h-60 overflow-y-auto">
                {guilds.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      onSelectGuild(g);
                      setShowServerDropdown(false);
                    }}
                    className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                      selectedGuild?.id === g.id
                        ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                        : "text-slate-300 hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="w-7 h-7 rounded bg-slate-800 overflow-hidden flex items-center justify-center font-bold text-xs text-cyan-300">
                      {g.icon ? <img src={g.icon} alt={g.name} className="w-full h-full object-cover" /> : g.name.substring(0, 2)}
                    </div>
                    <div className="text-left truncate flex-1">
                      <div className="truncate font-semibold">{g.name}</div>
                      <div className="text-[10px] text-slate-500">ID: {g.id}</div>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live Bot Ping Status Badge */}
        <div className="hidden sm:flex items-center gap-2 bg-emerald-950/40 border border-emerald-800/40 px-3 py-1 rounded-full text-[11px] font-mono font-medium text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>BOT ONLINE</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">{pingMs}ms</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Real-time Security Alert Bell */}
        <div className="relative">
          <button
            onClick={() => setShowAlertsDropdown(!showAlertsDropdown)}
            className="relative p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition"
          >
            <Bell className="w-4 h-4" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white font-bold text-[10px] flex items-center justify-center animate-bounce">
                {alerts.length}
              </span>
            )}
          </button>

          {showAlertsDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-[#0F1623] border border-slate-800 rounded-xl shadow-2xl p-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" /> Live Security Alerts
                </span>
                {alerts.length > 0 && (
                  <button
                    onClick={onClearAlerts}
                    className="text-[10px] font-mono text-cyan-400 hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>
              <div className="space-y-2 mt-2 max-h-72 overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-xs font-mono">
                    No active security threat alerts
                  </div>
                ) : (
                  alerts.map((a) => (
                    <div
                      key={a.id}
                      className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className={a.severity === "critical" ? "text-red-400" : "text-amber-400"}>
                          {a.title}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">{a.time}</span>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-tight">{a.desc}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Discord OAuth User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-lg text-slate-200 transition"
          >
            <div className="w-6 h-6 rounded-full bg-cyan-600 overflow-hidden flex items-center justify-center font-bold text-xs">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
              ) : (
                user?.username?.substring(0, 1) || "A"
              )}
            </div>
            <span className="text-xs font-semibold max-w-[100px] truncate">{user?.global_name || user?.username || "Admin"}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showUserDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-[#0F1623] border border-slate-800 rounded-xl shadow-2xl p-3 z-50">
              <div className="pb-2 border-b border-slate-800">
                <div className="text-xs font-bold text-white">{user?.global_name || user?.username}</div>
                <div className="text-[10px] text-slate-400 font-mono">ID: {user?.id}</div>
              </div>
              <div className="pt-2 space-y-1">
                <a
                  href="/api/auth/login"
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 text-xs text-slate-300 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-cyan-400" /> Discord OAuth Login
                </a>
                <button
                  onClick={async () => {
                    await fetch("/api/auth/logout", { method: "POST" });
                    window.location.reload();
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-red-950/40 text-xs text-red-400 transition"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
