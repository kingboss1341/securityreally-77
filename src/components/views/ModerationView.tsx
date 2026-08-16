"use client";

import React, { useState, useEffect } from "react";
import { Gavel, Plus, ShieldAlert, AlertTriangle, UserX, Clock, Ban } from "lucide-react";

interface ModerationViewProps {
  guildId: string;
}

export function ModerationView({ guildId }: ModerationViewProps) {
  const [cases, setCases] = useState<any[]>([]);
  const [warnings, setWarnings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form for issuing new case
  const [actionType, setActionType] = useState("warn");
  const [targetId, setTargetId] = useState("");
  const [targetTag, setTargetTag] = useState("");
  const [reason, setReason] = useState("");
  const [duration, setDuration] = useState("15");

  const fetchCases = async () => {
    try {
      const res = await fetch(`/api/guilds/${guildId}/moderation`);
      const data = await res.json();
      setCases(data.cases || []);
      setWarnings(data.warnings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [guildId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId || !targetTag) return;

    try {
      await fetch(`/api/guilds/${guildId}/moderation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType,
          targetId,
          targetTag,
          reason: reason || "Issued via /77 SECURITY Dashboard",
          durationMinutes: parseInt(duration, 10),
        }),
      });
      setShowModal(false);
      setTargetId("");
      setTargetTag("");
      setReason("");
      fetchCases();
    } catch (err) {
      console.error(err);
    }
  };

  const escalationSteps = [
    { violation: 1, action: "WARN", duration: "-" },
    { violation: 2, action: "TIMEOUT", duration: "10 Mins" },
    { violation: 3, action: "TIMEOUT", duration: "60 Mins" },
    { violation: 4, action: "KICK", duration: "Immediate" },
    { violation: 5, action: "PERMANENT BAN", duration: "Permanent" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Gavel className="w-6 h-6 text-amber-400" /> Moderation Command Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Execute moderation commands (/warn, /timeout, /kick, /ban), view warning records, and configure escalation policies.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Issue Punishment Case
        </button>
      </div>

      {/* Violation Escalation Matrix */}
      <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-3">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" /> Automated Violation Escalation Matrix
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {escalationSteps.map((s) => (
            <div key={s.violation} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">Violation #{s.violation}</div>
              <div className="text-xs font-black text-amber-400">{s.action}</div>
              <div className="text-[10px] font-mono text-slate-500">{s.duration}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Cases Table */}
      <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recent Moderation Cases ({cases.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase">
                <th className="py-2 px-3">Case #</th>
                <th className="py-2 px-3">Action</th>
                <th className="py-2 px-3">Target User</th>
                <th className="py-2 px-3">Moderator</th>
                <th className="py-2 px-3">Reason</th>
                <th className="py-2 px-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {cases.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-500 font-mono">
                    No moderation cases recorded yet.
                  </td>
                </tr>
              ) : (
                cases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-900/50">
                    <td className="py-3 px-3 font-mono font-bold text-cyan-400">#{c.caseNumber}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-amber-950 text-amber-400 border border-amber-800 uppercase">
                        {c.actionType}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-white">{c.targetTag}</td>
                    <td className="py-3 px-3 text-slate-300 font-mono">{c.moderatorTag}</td>
                    <td className="py-3 px-3 text-slate-400 max-w-xs truncate">{c.reason}</td>
                    <td className="py-3 px-3 text-slate-500 font-mono text-[10px]">
                      {new Date(c.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Execute Punishment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#0F1623] border border-slate-800 rounded-2xl shadow-2xl p-6 relative">
            <h2 className="text-lg font-black text-white uppercase tracking-wider mb-4">Issue Moderation Case</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Action Type</label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                >
                  <option value="warn">Warn (/warn)</option>
                  <option value="timeout">Timeout (/timeout)</option>
                  <option value="kick">Kick (/kick)</option>
                  <option value="ban">Ban (/ban)</option>
                  <option value="softban">Softban (/softban)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Target User Tag</label>
                <input
                  type="text"
                  placeholder="e.g. BadActor#1337"
                  value={targetTag}
                  onChange={(e) => setTargetTag(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Target User Discord ID</label>
                <input
                  type="text"
                  placeholder="e.g. 888111222333444"
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
              </div>

              {actionType === "timeout" && (
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Reason</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason for punishment..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs"
                >
                  Submit Punishment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
