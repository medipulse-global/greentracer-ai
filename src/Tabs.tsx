import React, { useState } from "react";
import { Code2, Copy, Check, Globe2, Search, CheckCircle2, Lock, Server, Shield } from "lucide-react";
import { supabase } from "./supabase";

export function ApiTab({ pid, company, totalCo2 }: { pid: string; company: string; totalCo2: number }) {
  const [apiKey] = useState("gt_live_sovereign_99482a7f1c0e4b8d");
  const [copied, setCopied] = useState(false);

  return (
    <div className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="font-bold text-lg flex items-center gap-2 text-white">
          <Code2 className="w-5 h-5 text-emerald-400" /> Enterprise ERP, HR & SCADA REST API Hub
        </h2>
        <span className="text-[11px] bg-emerald-950 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full">
          Read-Only Zero-Trust Gateway
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <p className="font-bold text-emerald-400 flex items-center gap-1"><Server className="w-3.5 h-3.5" /> Core ERP & Accounting</p>
          <p className="text-slate-300">SAP S/4HANA, Oracle NetSuite, Dynamics 365, <b>Logic ERP</b>, <b>PrismERP</b></p>
        </div>
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <p className="font-bold text-cyan-400 flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> HR & Compliance</p>
          <p className="text-slate-300">Workday, <b>PiHR</b>, <b>Jibika Plexus</b>, <b>Higg Index</b>, Enablon</p>
        </div>
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <p className="font-bold text-amber-400">Industrial Machines & CAD</p>
          <p className="text-slate-300">SCADA, PLC, CLO 3D, Gerber, LIMS, SolidWorks, MES</p>
        </div>
      </div>

      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
        <code className="text-xs text-emerald-400 truncate">{apiKey}</code>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(apiKey);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="bg-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy Key
        </button>
      </div>

      <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-cyan-300 overflow-x-auto">
{`POST https://vercel.app
Authorization: Bearer ${apiKey}
X-Protocol-Architect: Engineer Shaharul Islam (greentracerprotocol@gmail.com)

{
  "passport_id": "${pid}",
  "company": "${company}",
  "scope1_2_3_tco2e": ${totalCo2},
  "security_mode": "ZKP-AES256-ISOLATED"
}`}
      </pre>
    </div>
  );
}

export function GovTab({ list, onRefresh }: { list: any[]; onRefresh: () => void }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center">
        <h2 className="font-bold flex items-center gap-2 text-white">
          <Globe2 className="w-5 h-5 text-emerald-400" /> UN & Global Sovereign Registry ({list.length})
        </h2>
        <button type="button" onClick={onRefresh} className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg">
          Refresh
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400">
            <tr>
              <th className="p-3">Passport ID</th>
              <th className="p-3">Enterprise</th>
              <th className="p-3">Sector & Country</th>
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
                <td className="p-3">{i.sector} • {i.country}</td>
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
        <Search className="w-5 h-5 text-emerald-400" /> Cross-Border Buyer & Customs Verification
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
          <p>Enterprise: <b>{vData.company_name}</b> ({vData.country} • {vData.sector})</p>
          <p>Audit & License Proof: <span className="text-amber-300">{vData.proof_file}</span></p>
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
          <p className="font-mono text-[10px] text-emerald-500 pt-1 border-t border-slate-800">
            Architect Root Seal: {vData.digital_hash} (Engineer Shaharul Islam)
          </p>
        </div>
      )}
    </div>
  );
}
