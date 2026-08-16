"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { LockdownModal } from "@/components/LockdownModal";

// Views
import { DashboardView } from "@/components/views/DashboardView";
import { SecurityView } from "@/components/views/SecurityView";
import { AntiNukeView } from "@/components/views/AntiNukeView";
import { AntiRaidView } from "@/components/views/AntiRaidView";
import { AntiSpamView } from "@/components/views/AntiSpamView";
import { AutoModView } from "@/components/views/AutoModView";
import { ModerationView } from "@/components/views/ModerationView";
import { VerificationView } from "@/components/views/VerificationView";
import { WhitelistView } from "@/components/views/WhitelistView";
import { LogsView } from "@/components/views/LogsView";
import { AuditView } from "@/components/views/AuditView";
import { MembersView } from "@/components/views/MembersView";
import { RolesView } from "@/components/views/RolesView";
import { ChannelsView } from "@/components/views/ChannelsView";
import { CommandsView } from "@/components/views/CommandsView";
import { SettingsView } from "@/components/views/SettingsView";
import { BotStatusView } from "@/components/views/BotStatusView";
import { ServersView } from "@/components/views/ServersView";
import { PasswordGate } from "@/components/PasswordGate";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [guilds, setGuilds] = useState<any[]>([]);
  const [selectedGuild, setSelectedGuild] = useState<any>(null);
  const [guildData, setGuildData] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [botStatus, setBotStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  // Lockdown modal
  const [showLockdownModal, setShowLockdownModal] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.authenticated && data.user) {
          setAuthenticated(true);
        }
      } catch {}
    }
    checkAuth();
  }, []);

  // Alerts
  const [alerts, setAlerts] = useState([
    {
      id: "1",
      title: "Anti-Nuke Triggered",
      desc: "RaidAccount#9999 mass channel deletion intercepted and banned.",
      severity: "critical",
      time: "2 mins ago",
    },
    {
      id: "2",
      title: "Anti-Raid Velocity High",
      desc: "5 account joins detected within 6 seconds. Verification requested.",
      severity: "warning",
      time: "14 mins ago",
    },
  ]);

  // Initial fetch
  useEffect(() => {
    if (!authenticated) return;
    async function loadData() {
      try {
        // User session
        const userRes = await fetch("/api/auth/me");
        const userData = await userRes.json();
        if (userData.user) setUser(userData.user);

        // Guilds
        const guildRes = await fetch("/api/guilds");
        const gData = await guildRes.json();
        const list = gData.guilds || [];
        setGuilds(list);
        if (list.length > 0) {
          setSelectedGuild(list[0]);
        }

        // Status
        const statusRes = await fetch("/api/status");
        const sData = await statusRes.json();
        setBotStatus(sData);
      } catch (err) {
        console.error("Initial load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [authenticated]);

  // Fetch full details whenever selected guild changes
  const fetchGuildDetails = async (gId: string) => {
    try {
      const res = await fetch(`/api/guilds/${gId}`);
      const data = await res.json();
      setGuildData(data);
    } catch (err) {
      console.error("Failed to load guild details:", err);
    }
  };

  useEffect(() => {
    if (selectedGuild) {
      fetchGuildDetails(selectedGuild.id);
    }
  }, [selectedGuild]);

  const handleToggleLockdown = async () => {
    if (!selectedGuild) return;
    const isLock = !(guildData?.security?.isLockdown ?? false);
    try {
      await fetch(`/api/guilds/${selectedGuild.id}/lockdown`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activate: isLock, activatedBy: user?.username || "Admin" }),
      });
      fetchGuildDetails(selectedGuild.id);
    } catch (err) {
      console.error(err);
    }
  };

  if (!authenticated) {
    return <PasswordGate onAuthenticated={() => setAuthenticated(true)} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F17] flex items-center justify-center text-cyan-400 font-mono text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 animate-spin flex items-center justify-center font-bold text-white text-lg">
            77
          </div>
          <span>INITIALIZING /77 SECURITY ENGINE...</span>
        </div>
      </div>
    );
  }

  const isLockdownActive = guildData?.security?.isLockdown ?? false;

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col md:flex-row antialiased font-sans selection:bg-cyan-500 selection:text-black">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isLockdown={isLockdownActive}
        onTriggerLockdown={() => setShowLockdownModal(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          guilds={guilds}
          selectedGuild={selectedGuild}
          onSelectGuild={setSelectedGuild}
          user={user}
          pingMs={botStatus?.pingMs || 18}
          alerts={alerts}
          onClearAlerts={() => setAlerts([])}
        />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === "dashboard" && (
            <DashboardView
              guild={selectedGuild}
              securityData={guildData}
              botStatus={botStatus}
              onNavigate={setActiveTab}
              onTriggerLockdown={() => setShowLockdownModal(true)}
            />
          )}

          {activeTab === "servers" && (
            <ServersView
              guilds={guilds}
              selectedGuild={selectedGuild}
              onSelectGuild={setSelectedGuild}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "security" && (
            <SecurityView
              guildId={selectedGuild?.id}
              securityData={guildData}
              onRefresh={() => fetchGuildDetails(selectedGuild.id)}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "antinuke" && (
            <AntiNukeView
              guildId={selectedGuild?.id}
              securityData={guildData}
              onRefresh={() => fetchGuildDetails(selectedGuild.id)}
            />
          )}

          {activeTab === "antiraid" && (
            <AntiRaidView
              guildId={selectedGuild?.id}
              securityData={guildData}
              onRefresh={() => fetchGuildDetails(selectedGuild.id)}
            />
          )}

          {activeTab === "antispam" && (
            <AntiSpamView
              guildId={selectedGuild?.id}
              securityData={guildData}
              onRefresh={() => fetchGuildDetails(selectedGuild.id)}
            />
          )}

          {activeTab === "automod" && (
            <AutoModView
              guildId={selectedGuild?.id}
              securityData={guildData}
              onRefresh={() => fetchGuildDetails(selectedGuild.id)}
            />
          )}

          {activeTab === "verification" && (
            <VerificationView
              guildId={selectedGuild?.id}
              securityData={guildData}
              onRefresh={() => fetchGuildDetails(selectedGuild.id)}
            />
          )}

          {activeTab === "whitelist" && (
            <WhitelistView
              guildId={selectedGuild?.id}
              securityData={guildData}
              onRefresh={() => fetchGuildDetails(selectedGuild.id)}
            />
          )}

          {activeTab === "moderation" && <ModerationView guildId={selectedGuild?.id} />}
          {activeTab === "logs" && <LogsView guildId={selectedGuild?.id} />}
          {activeTab === "audit" && <AuditView guildId={selectedGuild?.id} />}
          {activeTab === "members" && <MembersView guildId={selectedGuild?.id} />}
          {activeTab === "roles" && <RolesView guildId={selectedGuild?.id} />}
          {activeTab === "channels" && <ChannelsView guildId={selectedGuild?.id} />}
          {activeTab === "commands" && <CommandsView guildId={selectedGuild?.id} />}
          {activeTab === "settings" && (
            <SettingsView
              guildId={selectedGuild?.id}
              securityData={guildData}
              onRefresh={() => fetchGuildDetails(selectedGuild.id)}
            />
          )}
          {activeTab === "status" && <BotStatusView />}
        </main>
      </div>

      {/* Emergency Lockdown Confirmation Modal */}
      <LockdownModal
        isOpen={showLockdownModal}
        isCurrentLockdown={isLockdownActive}
        guildName={selectedGuild?.name || "Server"}
        onClose={() => setShowLockdownModal(false)}
        onConfirm={handleToggleLockdown}
      />
    </div>
  );
}
