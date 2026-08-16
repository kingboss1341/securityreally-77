"use client";

import React, { useState } from "react";
import { List, Plus, Trash2, ShieldCheck, User, Shield, Bot } from "lucide-react";

interface WhitelistViewProps {
  guildId: string;
  securityData: any;
  onRefresh: () => void;
}

export function WhitelistView({ guildId, securityData, onRefresh }: WhitelistViewProps) {
  const whitelist = securityData?.whitelist || [];
  const [showModal, setShowModal] = useState(false);
  const [targetId, setTargetId] = useState("");
  const [targetType, setTargetType] = useState("user");
  const [targetName, setTargetName] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId || !targetName) return;

    try {
      await fetch(`/api/guilds/${guildId}/whitelist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetId,
          targetType,
          targetName,
          protectedActions: ["all"],
          addedBy: "Dashboard Administrator",
        }),
      });
      setShowModal(false);
      setTargetId("");
      setTargetName("");
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await fetch(`/api/guilds/${guildId}/whitelist/${id}`, {
        method: "DELETE",
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <List className="w-6 h-6 text-cyan-400" /> Whitelist System
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Exempt trusted users, administrator roles, and verified bots from Anti-Nuke, Anti-Raid, and AutoMod actions.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Entity To Whitelist
        </button>
      </div>

      <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Whitelisted Entities ({whitelist.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase">
                <th className="py-2 px-3">Type</th>
                <th className="py-2 px-3">Entity Name</th>
                <th className="py-2 px-3">ID</th>
                <th className="py-2 px-3">Protected Scope</th>
                <th className="py-2 px-3">Added By</th>
                <th className="py-2 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {whitelist.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-500 font-mono">
                    No whitelisted entities configured.
                  </td>
                </tr>
              ) : (
                whitelist.map((w: any) => (
                  <tr key={w.id} className="hover:bg-slate-900/50">
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-cyan-950 text-cyan-400 border border-cyan-800 uppercase flex items-center gap-1 w-fit">
                        {w.targetType === "user" ? <User className="w-3 h-3" /> : w.targetType === "role" ? <Shield className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                        {w.targetType}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-white">{w.targetName}</td>
                    <td className="py-3 px-3 text-slate-400 font-mono">{w.targetId}</td>
                    <td className="py-3 px-3 text-cyan-300 font-mono text-[11px]">
                      {(w.protectedActions as string[])?.join(", ") || "ALL ENGINES"}
                    </td>
                    <td className="py-3 px-3 text-slate-400 font-mono">{w.addedBy}</td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => handleRemove(w.id)}
                        className="p-1.5 rounded-lg hover:bg-red-950/60 text-slate-400 hover:text-red-400 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#0F1623] border border-slate-800 rounded-2xl shadow-2xl p-6 relative">
            <h2 className="text-lg font-black text-white uppercase tracking-wider mb-4">Add Entity To Whitelist</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Entity Type</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                >
                  <option value="user">User</option>
                  <option value="role">Role</option>
                  <option value="bot">Bot</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Entity Name / Tag</label>
                <input
                  type="text"
                  placeholder="e.g. Lead Administrator"
                  value={targetName}
                  onChange={(e) => setTargetName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Discord ID</label>
                <input
                  type="text"
                  placeholder="e.g. 123456789012345678"
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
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
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs"
                >
                  Confirm Whitelist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
