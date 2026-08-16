"use client";

import React from "react";
import {
  Shield,
  LayoutDashboard,
  Server,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Filter,
  Gavel,
  CheckCircle2,
  List,
  FileText,
  Users,
  ShieldAlert as RoleIcon,
  Hash,
  Terminal,
  Settings,
  Activity,
  History,
  Lock,
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isLockdown: boolean;
  onTriggerLockdown: () => void;
}

export function Sidebar({ activeTab, setActiveTab, isLockdown, onTriggerLockdown }: SidebarProps) {
  const categories = [
    {
      title: "CORE DASHBOARD",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "servers", label: "Servers", icon: Server },
        { id: "status", label: "Bot Status & Health", icon: Activity },
      ],
    },
    {
      title: "SECURITY ENGINES",
      items: [
        { id: "security", label: "Security Overview", icon: ShieldCheck },
        { id: "antinuke", label: "Anti-Nuke", icon: ShieldAlert },
        { id: "antiraid", label: "Anti-Raid", icon: Zap },
        { id: "antispam", label: "Anti-Spam", icon: Filter },
        { id: "automod", label: "AutoMod", icon: FileText },
        { id: "verification", label: "Verification", icon: CheckCircle2 },
        { id: "whitelist", label: "Whitelist System", icon: List },
      ],
    },
    {
      title: "MODERATION & AUDIT",
      items: [
        { id: "moderation", label: "Moderation System", icon: Gavel },
        { id: "logs", label: "Security Logs", icon: FileText },
        { id: "audit", label: "Audit History", icon: History },
      ],
    },
    {
      title: "SERVER MANAGEMENT",
      items: [
        { id: "members", label: "Members", icon: Users },
        { id: "roles", label: "Roles", icon: RoleIcon },
        { id: "channels", label: "Channels", icon: Hash },
        { id: "commands", label: "Bot Commands", icon: Terminal },
        { id: "settings", label: "Server Settings", icon: Settings },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-[#0B0F17] border-r border-slate-800 text-slate-300 flex flex-col h-screen sticky top-0 select-none z-20">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center font-bold text-white shadow-lg shadow-cyan-500/20">
              <span className="text-xl tracking-tighter">77</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0B0F17] animate-pulse" />
          </div>
          <div>
            <div className="font-extrabold text-white tracking-wider flex items-center gap-1 text-base">
              /77 SECURITY
            </div>
            <div className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block"></span> 24/7 ONLINE SHIELD
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 overflow-y-auto p-3 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
        {categories.map((cat, idx) => (
          <div key={idx}>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-2 font-mono">
              {cat.title}
            </div>
            <div className="space-y-1">
              {cat.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${
                      isActive
                        ? "bg-gradient-to-r from-cyan-500/20 to-blue-600/10 text-cyan-400 border border-cyan-500/30 font-semibold shadow-sm shadow-cyan-500/10"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-cyan-400" : "text-slate-500"}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Emergency Lockdown Trigger */}
      <div className="p-3 border-t border-slate-800 bg-[#070A10]">
        <button
          onClick={onTriggerLockdown}
          className={`w-full py-2.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md ${
            isLockdown
              ? "bg-red-600 hover:bg-red-700 text-white animate-pulse shadow-red-600/30"
              : "bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/50 shadow-red-900/20"
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>{isLockdown ? "LOCKDOWN ACTIVE (LIFT)" : "EMERGENCY LOCKDOWN"}</span>
        </button>
      </div>
    </aside>
  );
}
