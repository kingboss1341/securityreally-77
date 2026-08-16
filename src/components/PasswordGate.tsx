"use client";

import React, { useState } from "react";
import { Shield, Lock, Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";

interface PasswordGateProps {
  onAuthenticated: () => void;
}

export function PasswordGate({ onAuthenticated }: PasswordGateProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trimmed = password.trim();
    if (!trimmed) {
      setError("Fadlan geli password-ka.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: trimmed }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Server response was not JSON");
      }

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
        // Open the protected dashboard immediately after the server confirms the password.
        // The API also sets an HTTP-only cookie for future refreshes.
        setTimeout(() => {
          onAuthenticated();
        }, 350);
        return;
      } else {
        setError(data.error || "Password khaldan. Fadlan isku day mar kale.");
      }
    } catch (err) {
      setError("Khalad dhacay marka la xiriirayay server-ka. Fadlan dib u day.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B12] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background grid + glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.15),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(139,92,246,0.1),transparent_50%)]" />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(6,182,212,1) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative w-full max-w-md">
        <div className="bg-[#0D131F]/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl p-8 space-y-6">
          {/* Brand */}
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center mx-auto shadow-xl shadow-cyan-500/30">
              <Shield className="w-8 h-8 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight flex items-center justify-center gap-2">
                <span className="text-cyan-400">/77</span> SECURITY
              </h1>
              <p className="text-xs text-slate-400 mt-1 font-mono uppercase tracking-widest">
                All-in-One Discord Security Dashboard
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80">
            <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-800/50 text-center mb-5">
              <p className="text-[11px] text-cyan-300 font-mono flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Gali Password-ka Dashboard-ka si aad u gasho
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 block uppercase tracking-wider font-mono">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    autoFocus
                    autoComplete="current-password"
                    placeholder="kingboss.13"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700 focus:border-cyan-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition"
                    disabled={loading || success}
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-950/40 border border-red-800/60 text-red-400 text-xs font-mono flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" /> {error}
                </div>
              )}

              {success && (
                <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-emerald-400 text-xs font-mono flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> Waa la aqbalay! Fadlan sug...
                </div>
              )}

              <button
                type="submit"
                disabled={loading || success || !password.trim()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Waa la hubinayaa...
                  </>
                ) : success ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Waa la galiyay!
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4" /> Geli Dashboard-ka
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-slate-800/80 text-center">
            <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
              24/7 Real-Time Discord Security Shield
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
