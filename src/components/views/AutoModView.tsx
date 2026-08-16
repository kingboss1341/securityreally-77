"use client";

import React, { useState } from "react";
import { ShieldCheck, Plus, Trash2, CheckCircle2 } from "lucide-react";

interface AutoModViewProps {
  guildId: string;
  securityData: any;
  onRefresh: () => void;
}

export function AutoModView({ guildId, securityData, onRefresh }: AutoModViewProps) {
  const rules = securityData?.autoModRules || [];
  const [newWord, setNewWord] = useState("");
  const [words, setWords] = useState<string[]>(["malware", "scam", "phishing", "free nitro", "steamgift"]);

  const handleAddWord = () => {
    if (newWord.trim() && !words.includes(newWord.trim().toLowerCase())) {
      setWords([...words, newWord.trim().toLowerCase()]);
      setNewWord("");
    }
  };

  const handleRemoveWord = (word: string) => {
    setWords(words.filter((w) => w !== word));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" /> AutoMod Rule Engine
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automated keyword filters, allowed link domains, and content moderation rules.
          </p>
        </div>
      </div>

      {/* Active Rules List */}
      <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Active System AutoMod Policies</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rules.map((rule: any) => (
            <div key={rule.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-start justify-between">
              <div>
                <div className="font-bold text-white text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {rule.name}
                </div>
                <div className="text-[11px] text-slate-400 font-mono mt-1">
                  Type: {rule.ruleType} • Action: {rule.action.toUpperCase()}
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                ENABLED
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Blacklisted Keywords */}
      <div className="p-5 rounded-2xl bg-[#0E1320] border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Custom Blacklisted Keywords & Phrases</h3>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Enter word or phrase to block..."
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
          />
          <button
            onClick={handleAddWord}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Word
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {words.map((w) => (
            <span
              key={w}
              className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 text-xs font-mono flex items-center gap-2"
            >
              <span>{w}</span>
              <button onClick={() => handleRemoveWord(w)} className="text-slate-500 hover:text-red-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
