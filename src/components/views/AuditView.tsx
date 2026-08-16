"use client";

import React, { useState, useEffect } from "react";
import { History, ShieldAlert, Filter, Search } from "lucide-react";

interface AuditViewProps {
  guildId: string;
}

export function AuditView({ guildId }: AuditViewProps) {
  const [logs, setLogs] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const fetchLogs = async () => {
    try {
      const res = await fetch(`/api/guilds/${guildId}/logs`);
      const data = await res.json();
      setLogs(data.logs || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [guildId]);

  const filteredLogs = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      (l.userTag && l.userTag.toLowerCase().includes(search.toLowerCase())) ||
      (l.reason && l.reason.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <History className="w-6 h-6 text-cyan-400" /> Audit History Index
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Immutable record of all historical security triggers, administrative overrides, and system punishments.
          </p>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#0E1320] border border-slate-800 flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search audit records by user tag, action name, or reason..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-xs text-white focus:outline-none"
        />
      </div>

      <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase">
                <th className="py-2.5 px-3">Event ID</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Action Executed</th>
                <th className="py-2.5 px-3">Executor / Trigger</th>
                <th className="py-2.5 px-3">Reason</th>
                <th className="py-2.5 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-500 font-sans">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-900/50">
                    <td className="py-3 px-3 font-bold text-cyan-400">#{l.id}</td>
                    <td className="py-3 px-3 uppercase text-[10px] font-bold text-slate-300">{l.eventType}</td>
                    <td className="py-3 px-3 font-bold text-white">{l.action}</td>
                    <td className="py-3 px-3 text-slate-300">{l.userTag || l.userId}</td>
                    <td className="py-3 px-3 text-slate-400 max-w-xs truncate">{l.reason}</td>
                    <td className="py-3 px-3 text-right text-slate-500 text-[10px]">
                      {new Date(l.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
