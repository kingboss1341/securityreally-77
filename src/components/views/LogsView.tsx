"use client";

import React, { useState, useEffect } from "react";
import { FileText, RefreshCw, AlertTriangle, ShieldAlert, Filter } from "lucide-react";

interface LogsViewProps {
  guildId: string;
}

export function LogsView({ guildId }: LogsViewProps) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("");

  const fetchLogs = async () => {
    try {
      let url = `/api/guilds/${guildId}/logs?`;
      if (filterType) url += `eventType=${filterType}&`;
      if (filterSeverity) url += `severity=${filterSeverity}&`;

      const res = await fetch(url);
      const data = await res.json();
      setLogs(data.logs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 4000); // 4-second polling
    return () => clearInterval(interval);
  }, [guildId, filterType, filterSeverity]);

  const severityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-950 text-red-400 border-red-800";
      case "dangerous":
        return "bg-rose-950 text-rose-400 border-rose-800";
      case "warning":
        return "bg-amber-950 text-amber-400 border-amber-800";
      default:
        return "bg-cyan-950 text-cyan-400 border-cyan-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-6 h-6 text-cyan-400" /> Real-Time Security Logs & Audit Stream
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Live audit logs for Anti-Nuke, Anti-Raid, Anti-Spam, AutoMod, and Moderation events.
          </p>
        </div>
        <button
          onClick={fetchLogs}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Feed
        </button>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[#0E1320] border border-slate-800">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 font-mono">
          <Filter className="w-4 h-4 text-cyan-400" /> FILTER BY:
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
        >
          <option value="">All Event Types</option>
          <option value="anti_nuke">Anti-Nuke</option>
          <option value="anti_raid">Anti-Raid</option>
          <option value="anti_spam">Anti-Spam</option>
          <option value="automod">AutoMod</option>
          <option value="moderation">Moderation</option>
          <option value="lockdown">Lockdown</option>
          <option value="verification">Verification</option>
        </select>

        <select
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
        >
          <option value="">All Severity Levels</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="dangerous">Dangerous</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {/* Log Feed */}
      <div className="space-y-3">
        {logs.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#0E1320] border border-slate-800 text-center text-slate-500 font-mono text-xs">
            No audit logs found matching selected criteria.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="p-4 rounded-xl bg-[#0E1320] border border-slate-800 hover:border-slate-700 transition space-y-2 font-mono"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${severityBadge(
                      log.severity
                    )}`}
                  >
                    {log.severity}
                  </span>
                  <span className="text-xs font-bold text-white uppercase">{log.eventType}</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-xs text-cyan-400 font-bold">{log.action}</span>
                </div>
                <span className="text-[10px] text-slate-500">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="text-xs text-slate-300 font-sans">
                <span className="text-slate-400 font-mono font-bold">User/Executor: </span>
                <span className="text-white font-semibold">{log.userTag || log.userId}</span>
                {log.targetName && (
                  <>
                    <span className="text-slate-500 mx-2">•</span>
                    <span className="text-slate-400 font-mono font-bold">Target: </span>
                    <span className="text-cyan-300">{log.targetName}</span>
                  </>
                )}
              </div>

              {log.reason && (
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800/80 text-[11px] text-slate-400">
                  <span className="text-amber-400 font-bold">Reason: </span>
                  {log.reason}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
