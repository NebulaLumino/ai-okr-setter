"use client";
import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({ teamName: "", quarter: "Q2 2026", companyOKRs: "", focusAreas: "", prevQuarterPerformance: "" });
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const generate = async () => {
    if (!form.teamName || !form.quarter) { setError("Team name and quarter are required."); return; }
    setLoading(true); setError(""); setResult("");
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Error"); return; }
      setResult(data.result);
    } catch { setError("Failed to generate."); } finally { setLoading(false); }
  };

  const copy = async () => { await navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 text-white">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent mb-3">OKR Setter Generator</h1>
          <p className="text-slate-400">Quarterly OKRs with measurable KRs, confidence ratings, and initiatives.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-6 space-y-5">
            <div>
              <label className="block text-sm text-slate-300 mb-1">Team / Individual Name *</label>
              <input name="teamName" value={form.teamName} onChange={handleChange} placeholder="e.g., Product Engineering, Sarah Chen"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Quarter *</label>
              <select name="quarter" value={form.quarter} onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:border-teal-500 focus:outline-none">
                {["Q1 2026","Q2 2026","Q3 2026","Q4 2026","Q1 2027"].map((q) => <option key={q}>{q}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Company-Level OKRs</label>
              <textarea name="companyOKRs" value={form.companyOKRs} onChange={handleChange} rows={2}
                placeholder="Company objectives to align team OKRs with..."
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none resize-none" />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Focus Areas (3-5)</label>
              <input name="focusAreas" value={form.focusAreas} onChange={handleChange}
                placeholder="e.g., Growth, Retention, Platform reliability"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Previous Quarter Performance</label>
              <textarea name="prevQuarterPerformance" value={form.prevQuarterPerformance} onChange={handleChange} rows={2}
                placeholder="What was achieved last quarter? Any context that informs this quarter's goals?"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none resize-none" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={generate} disabled={loading}
              className="w-full bg-teal-600 hover:bg-teal-500 disabled:bg-teal-900 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Generating OKRs..." : "Generate OKRs"}
            </button>
          </div>
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-teal-300">OKR Set</h2>
              {result && <button onClick={copy} className="text-sm text-teal-400 hover:text-teal-300 border border-teal-500/40 px-3 py-1 rounded-lg">{copied ? "✓ Copied" : "Copy"}</button>}
            </div>
            <div className="flex-1 bg-slate-800/50 rounded-xl p-5 overflow-y-auto max-h-[600px]">
              {result ? <pre className="whitespace-pre-wrap text-slate-200 text-sm leading-relaxed">{result}</pre> : (
                <div className="flex items-center justify-center h-full text-slate-500"><p>OKRs will appear here...</p></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
