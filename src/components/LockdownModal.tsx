"use client";

import React, { useState } from "react";
import { AlertTriangle, Lock, ShieldAlert, X } from "lucide-react";

interface LockdownModalProps {
  isOpen: boolean;
  isCurrentLockdown: boolean;
  guildName: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function LockdownModal({
  isOpen,
  isCurrentLockdown,
  guildName,
  onClose,
  onConfirm,
}: LockdownModalProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleExecute = async () => {
    setLoading(true);
    await onConfirm();
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-[#0F1623] border border-red-800/60 rounded-2xl shadow-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-700/80 flex items-center justify-center text-red-500 shadow-lg shadow-red-950/50">
            <Lock className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white uppercase tracking-wide">
              {isCurrentLockdown ? "LIFT SERVER LOCKDOWN" : "EMERGENCY SERVER LOCKDOWN"}
            </h2>
            <p className="text-xs text-slate-400 font-mono">Target Guild: {guildName}</p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-red-950/30 border border-red-900/50 text-xs text-slate-300 space-y-2 mb-6">
          <div className="flex items-center gap-2 font-bold text-red-400">
            <AlertTriangle className="w-4 h-4" /> CONFIRMATION REQUIRED
          </div>
          {isCurrentLockdown ? (
            <p>
              Lifting server lockdown will restore regular permission thresholds and allow normal member joins and channel activity.
            </p>
          ) : (
            <p>
              Activating Lockdown will restrict unauthorized channel modifications, increase Anti-Raid detection sensitivity to maximum, freeze suspicious bot actions, notify all security leads, and log all events in real time.
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleExecute}
            disabled={loading}
            className={`px-5 py-2.5 rounded-lg text-xs font-bold text-white transition flex items-center gap-2 ${
              isCurrentLockdown
                ? "bg-cyan-600 hover:bg-cyan-500 shadow-lg shadow-cyan-600/30"
                : "bg-red-600 hover:bg-red-500 shadow-lg shadow-red-600/30"
            }`}
          >
            {loading ? "Processing..." : isCurrentLockdown ? "Lift Lockdown" : "CONFIRM LOCKDOWN"}
          </button>
        </div>
      </div>
    </div>
  );
}
