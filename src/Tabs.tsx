import React, { useState } from "react";
import { Code2, Copy, Check, Globe2, Search, CheckCircle2, Lock } from "lucide-react";
import { supabase } from "./supabase";

export function ApiTab({ pid, company, totalCo2 }: { pid: string; company: string; totalCo2: number }) {
  const [apiKey] = useState("gt_live_sovereign_99482a7f1c0e4b8d");
  const [copied, setCopied] = useState(false);

  return (
    <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
      <h2 className="font-bold text-lg flex items-center gap-2 text-white">
        <Code2 className="w-5 h-5 text-emerald-400" /> Enterprise SAP, Oracle & ERP REST API
      </h2>
      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
        <code className="text-xs text-emerald-400 truncate">{apiKey}</code>
        <button
          onClick={() => {
            navigator.clipboard.writeText(apiKey);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="bg-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
        </button>
      </div>
      <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-cyan-300 overflow-x-auto">
{`POST https://greentracer.ai
Authorization: Bearer ${apiKey}
{"passport_id": "${pid}", "company": "${company}", "scope1_2_3_tco2e": ${totalCo2}}`}
      </pre>
    </div>
  );
}

export function GovTab({ list, onRefresh }: { list: any[]; onRefresh: () => void }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center">
        <h2 className="font-bold flex items-center gap-2 text-white">
          <Globe2 className="w-5 h-5 text-emerald-400" /> UN & Sovereign Registry ({list.length})
        </h2>
        <button onClick={onRefresh} className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg">
          Refresh
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Enterprise</th>
              <th className="p-3">Country</th>
              <th className="p-3">CO2</th>
              <th className="p-3">CBAM Saved</th>
              <th className="p-3">ESG</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {list.map((i) => (
              <tr key={i.passport_id}>
                <td className="p-3 font-mono text-emerald-400">{i.passport_id}</td>
                <td className="p-3 font-semibold">{i.company_name}</td>
                <td className="p-3">{i.country}</td>
                <td className="p-3">{i.carbon_emissions}t</td>
                <td className="p-3 text-cyan-400">€{i.cbam_tax_saved}</td>
                <td className="p-3 font-bold text-emerald-400">{i.esg_score}/100</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function VerifyTab({ initialId = "" }: { initialId?: string }) {
  const [vInput, setVInput] = useState(initialId);
  const [vData, setVData] = useState<any>(null);
  const [vErr, setVErr] = useState("");

  const runVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVErr("");
    setVData(null);
    const { data, error } = await supabase
      .from("green_passports")
      .select("*")
      .eq("passport_id", vInput.trim())
      .single();
    if (error || !data) setVErr("Passport ID not found in Sovereign Registry.");
    else setVData(data);
  };

  return (
    <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
      <h2 className="font-bold text-lg flex items-center gap-2 text-white">
        <Search className="w-5 h-5 text-emerald-400" /> Cross-Border Customs Verification
      </h2>
      <form onSubmit={runVerify} className="flex gap-2">
        <input
          value={vInput}
          onChange={(e) => setVInput(e.target.value)}
          placeholder="Enter Passport ID (GT-UN-2026-90421)"
          className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
        />
        <button type="submit" className="bg-emerald-600 px-4 py-2 rounded-xl font-bold text-sm">
          Verify
        </button>
      </form>
      {vErr && <p className="text-xs text-rose-400">{vErr}</p>}
      {vData && (
        <div className="bg-slate-950 border border-emerald-500/40 p-4 rounded-xl space-y-2 text-xs">
          <p className="text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> VERIFIED SOVEREIGN PASSPORT ({vData.passport_id})
          </p>
          <p>Enterprise: <b>{vData.company_name}</b> ({vData.country})</p>
          <p>
            Power Data:{" "}
            {vData.zkp_privacy_mode ? (
              <span className="text-purple-300 inline-flex items-center gap-1">
                <Lock className="w-3 h-3" /> Shielded via zk-SNARK
              </span>
            ) : (
              `${vData.electricity} kWh`
            )}
          </p>
          <p>ESG Rating: <b className="text-emerald-400">{vData.esg_score}/100 ({vData.grade})</b></p>
        </div>
      )}
    </div>
  );
}
