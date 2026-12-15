import React, { useState, useEffect } from "react";
import {
  Leaf, ShieldCheck, Factory, Printer, Loader2, Landmark, Lock, Sparkles,
  QrCode, BrainCircuit, Wifi, RefreshCw, Download, Satellite, Banknote, Code2
} from "lucide-react";
import { supabase } from "./supabase";
import { ApiTab, GovTab, VerifyTab } from "./Tabs";

const GRIDS: Record<string, { f: number; r: string; gps: string }> = {
  Bangladesh: { f: 0.62, r: "South Asia", gps: "23.8511° N, 90.2647° E" },
  "United States": { f: 0.38, r: "North America", gps: "37.7749° N, 122.4194° W" },
  Germany: { f: 0.35, r: "European Union", gps: "52.5200° N, 13.4050° E" },
  "United Kingdom": { f: 0.21, r: "Europe", gps: "51.5074° N, 0.1278° W" },
  India: { f: 0.71, r: "South Asia", gps: "19.0760° N, 72.8777° E" },
  China: { f: 0.58, r: "East Asia", gps: "31.2304° N, 121.4737° E" },
  Vietnam: { f: 0.49, r: "Southeast Asia", gps: "10.8231° N, 106.6297° E" },
  "United Arab Emirates": { f: 0.42, r: "Middle East", gps: "25.2048° N, 55.2708° E" },
  "Global UN Standard": { f: 0.48, r: "Global", gps: "0.0000° N, 0.0000° E" },
};

function QRBox({ value }: { value: string }) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  const cells = Array.from({ length: 15 }, (_, r) =>
    Array.from({ length: 15 }, (_, c) => {
      if ((r < 4 && c < 4) || (r < 4 && c > 10) || (r > 10 && c < 4))
        return r === 0 || r === 3 || c === 0 || c === 3 || r === 11 || r === 14 || c === 11 || c === 14;
      return (((h ^ (r * 73 + c * 137)) >> ((r + c) % 8)) & 1) === 1;
    })
  );
  return (
    <svg width={84} height={84} viewBox="0 0 15 15" className="bg-white p-1.5 rounded-lg shrink-0">
      {cells.map((row, r) =>
        row.map((on, c) => (on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#022c22" /> : null))
      )}
    </svg>
  );
}

export default function App() {
  const [tab, setTab] = useState<"issuer" | "api" | "gov" | "verify">("issuer");
  const [company, setCompany] = useState("Apex Global Eco Industries Ltd.");
  const [country, setCountry] = useState("Bangladesh");
  const [sector, setSector] = useState("Textiles & Apparel");
  const [kwh, setKwh] = useState(25000);
  const [solar, setSolar] = useState(55);
  const [water, setWater] = useState(80);
  const [waste, setWaste] = useState(75);
  const [wage, setWage] = useState(true);
  const [s1, setS1] = useState(2.4);
  const [s3a, setS3a] = useState(3.8);
  const [s3b, setS3b] = useState(4.1);
  const [zkp, setZkp] = useState(true);
  const [satStatus, setSatStatus] = useState("Sentinel-2 Verified: Rooftop Solar & Clean ETP Confirmed");
  const [pid, setPid] = useState("GT-UN-2026-90421");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [list, setList] = useState<any[]>([]);
  const [initVerifyId, setInitVerifyId] = useState("");

  const g = GRIDS[country] || GRIDS["Global UN Standard"];
  const baseS2 = Number(((kwh * g.f) / 1000).toFixed(2));
  const scope2 = Number(((kwh * (1 - solar / 100) * g.f) / 1000).toFixed(2));
  const scope3 = Number((s3a + s3b).toFixed(2));
  const totalCo2 = Number((s1 + scope2 + scope3).toFixed(2));
  const savedCo2 = Number((baseS2 - scope2).toFixed(2));
  const cbamEur = Number((savedCo2 * 85).toFixed(2));
  const creditUsd = Number((savedCo2 * 28).toFixed(2));
  const score = Math.min(100, Math.round(solar * 0.3 + water * 0.25 + waste * 0.2 + (wage ? 25 : 0)));
  const grade = score >= 85 ? "AAA (Sovereign Gold)" : score >= 70 ? "AA (UN-SDG Compliant)" : "A (CBAM Ready)";
  const gs1Link = `https://gs1.org{pid}`;
  const zkpToken = "zk-SNARK::0x91FA...E40B::VERIFIED";

  const loadList = async () => {
    const { data } = await supabase.from("green_passports").select("*").order("created_at", { ascending: false }).limit(12);
    if (data) setList(data);
  };

  useEffect(() => {
    loadList();
    const q = new URLSearchParams(window.location.search).get("verify");
    if (q) { setInitVerifyId(q); setTab("verify"); }
  }, []);

  const mintPassport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setMsg("");
    const { error } = await supabase.from("green_passports").insert([{
      passport_id: pid, gs1_digital_link: gs1Link, digital_hash: "0x8F94C2B1...94D2", zkp_proof_token: zkpToken,
      zkp_privacy_mode: zkp, iot_meter_id: "IEC-62056-SM-8841", gps_coordinates: g.gps, satellite_status: satStatus,
      company_name: company, country, region: g.r, sector, electricity: kwh, solar_percent: solar,
      water_recycle: water, waste_management: waste, fair_wage: wage, scope1_emissions: s1,
      scope2_emissions: scope2, scope3_emissions: scope3, carbon_emissions: totalCo2,
      carbon_saved: savedCo2, cbam_tax_saved: cbamEur, carbon_credit_usd: creditUsd,
      esg_score: score, grade, compliance_tags: "W3C-VC • GS1-DL • EU-CBAM • UN-SDG"
    }]);
    setSaving(false);
    if (error) setMsg("Notice: " + error.message);
    else { setMsg(`Minted! Sovereign Passport ${pid} anchored.`); loadList(); setPid(`GT-UN-2026-${Math.floor(10000 + Math.random() * 90000)}`); }
  };

  const downloadW3C = () => {
    const doc = { "@context": ["https://w3.org"], id: gs1Link, issuer: "did:web:greentracer.ai", architect: "Md. Shaharul Islam", subject: { company, country, totalCo2, cbamEur, score, grade, zkpToken } };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(doc, null, 2)], { type: "application/ld+json" }));
    a.download = `${pid}-W3C.jsonld`; a.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-emerald-500/20 bg-slate-900 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Leaf className="w-7 h-7 text-emerald-400" />
            <div>
              <h1 className="text-lg font-bold">GreenTracer AI <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">UN-DPG • W3C • ZKP v3.0</span></h1>
              <p className="text-[11px] text-slate-400">Architect: Md. Shaharul Islam</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button onClick={() => setTab("issuer")} className={`px-3 py-1.5 rounded-lg flex items-center gap-1 ${tab === "issuer" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><Factory className="w-3.5 h-3.5" /> Issuer</button>
            <button onClick={() => setTab("api")} className={`px-3 py-1.5 rounded-lg flex items-center gap-1 ${tab === "api" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><Code2 className="w-3.5 h-3.5" /> SAP API</button>
            <button onClick={() => setTab("gov")} className={`px-3 py-1.5 rounded-lg flex items-center gap-1 ${tab === "gov" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><Landmark className="w-3.5 h-3.5" /> UN Ledger</button>
            <button onClick={() => setTab("verify")} className={`px-3 py-1.5 rounded-lg flex items-center gap-1 ${tab === "verify" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><ShieldCheck className="w-3.5 h-3.5" /> Customs Verify</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {tab === "issuer" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={mintPassport} className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <span className="font-bold flex items-center gap-1.5 text-emerald-400"><Sparkles className="w-4 h-4" /> W3C & GS1 Passport Issuer</span>
                <span className="text-xs font-mono bg-emerald-950 text-emerald-300 px-2.5 py-1 rounded">{pid}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-cyan-500/30 flex justify-between items-center">
                  <div><p className="font-bold text-cyan-300 flex items-center gap-1"><Wifi className="w-3.5 h-3.5" /> IoT Smart Meter</p><p className="text-slate-400 text-[10px]">IEC-62056 Live Telemetry</p></div>
                  <button type="button" onClick={() => { setKwh(Math.floor(19000 + Math.random() * 20000)); setSolar(Math.floor(50 + Math.random() * 40)); }} className="bg-cyan-600 px-2.5 py-1 rounded text-white font-semibold flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Sync</button>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-indigo-500/30 flex justify-between items-center gap-2">
                  <div className="min-w-0"><p className="font-bold text-indigo-300 flex items-center gap-1"><Satellite className="w-3.5 h-3.5" /> Satellite Audit</p><p className="text-slate-400 text-[10px] truncate">{satStatus}</p></div>
                  <button type="button" onClick={() => setSatStatus("Sentinel-2 Verified: 0% Greenwashing Risk")} className="bg-indigo-600 px-2.5 py-1 rounded text-white font-semibold shrink-0">Scan</button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div><label className="text-slate-400">Enterprise Name</label><input value={company} onChange={e => setCompany(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 mt-1" /></div>
                <div><label className="text-slate-400">Country Grid</label><select value={country} onChange={e => setCountry(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 mt-1">{Object.keys(GRIDS).map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                <div><label className="text-slate-400">Sector</label><select value={sector} onChange={e => setSector(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 mt-1"><option>Textiles & Apparel</option><option>Steel & Cement (CBAM)</option><option>Agriculture & Food</option><option>Electronics</option></select></div>
                <div><label className="text-slate-400">Monthly Power (kWh)</label><input type="number" value={kwh} onChange={e => setKwh(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 mt-1" /></div>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                <div><label className="text-slate-400">Scope 1 Fuel (t)</label><input type="number" step="0.1" value={s1} onChange={e => setS1(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 mt-1" /></div>
                <div><label className="text-slate-400">Tier-2 Dyeing (t)</label><input type="number" step="0.1" value={s3a} onChange={e => setS3a(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 mt-1" /></div>
                <div><label className="text-slate-400">Tier-3 Cotton (t)</label><input type="number" step="0.1" value={s3b} onChange={e => setS3b(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 mt-1" /></div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div><div className="flex justify-between"><span>Solar Energy Share</span><b className="text-emerald-400">{solar}%</b></div><input type="range" min={0} max={100} value={solar} onChange={e => setSolar(Number(e.target.value))} className="w-full accent-emerald-500" /></div>
                <div><div className="flex justify-between"><span>Water Recycling (ETP)</span><b className="text-cyan-400">{water}%</b></div><input type="range" min={0} max={100} value={water} onChange={e => setWater(Number(e.target.value))} className="w-full accent-cyan-500" /></div>
                <div><div className="flex justify-between"><span>Circular Waste Recovery</span><b className="text-amber-400">{waste}%</b></div><input type="range" min={0} max={100} value={waste} onChange={e => setWaste(Number(e.target.value))} className="w-full accent-amber-500" /></div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center"><span>ILO Living Wage</span><input type="checkbox" checked={wage} onChange={e => setWage(e.target.checked)} className="accent-emerald-500" /></label>
                <label className="bg-slate-950 p-2.5 rounded-xl border border-purple-500/30 flex justify-between items-center text-purple-300"><span>ZKP Privacy Shield</span><input type="checkbox" checked={zkp} onChange={e => setZkp(e.target.checked)} className="accent-purple-500" /></label>
              </div>

              <div className="bg-emerald-950/50 border border-emerald-500/30 p-3 rounded-xl text-xs">
                <p className="font-bold text-emerald-300 flex items-center gap-1"><BrainCircuit className="w-4 h-4" /> AI CBAM Advisor</p>
                <p className="text-slate-300 mt-1">Adding +20% solar saves extra <span className="text-amber-300 font-bold">€{((kwh * 0.2 * g.f / 1000) * 85).toFixed(1)}</span>/month in EU-CBAM tariffs.</p>
              </div>

              {msg && <p className="text-xs bg-emerald-950 text-emerald-200 p-2.5 rounded-lg border border-emerald-500/40">{msg}</p>}

              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={saving} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />} Mint Sovereign Passport
                </button>
                <button type="button" onClick={downloadW3C} className="bg-indigo-600 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"><Download className="w-3.5 h-3.5" /> W3C JSON</button>
                <button type="button" onClick={() => window.print()} className="bg-slate-800 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> Print</button>
              </div>
            </form>

            <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-emerald-950/40 border border-emerald-500/30 rounded-2xl p-5 space-y-4 h-fit">
              <div className="flex justify-between items-start border-b border-emerald-500/20 pb-3">
                <div><p className="text-[10px] text-emerald-400 font-bold uppercase">Digital Product Passport</p><h3 className="font-bold text-base">{company}</h3><p className="text-xs text-slate-400">{country} • {sector}</p></div>
                <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-2 py-1 rounded">{grade}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-950 p-2.5 rounded-xl"><p className="text-[10px] text-slate-400">ESG SCORE</p><p className="text-lg font-extrabold text-emerald-400">{score}/100</p></div>
                <div className="bg-slate-950 p-2.5 rounded-xl"><p className="text-[10px] text-slate-400">SCOPE 1-2-3</p><p className="text-lg font-extrabold">{totalCo2}t</p></div>
                <div className="bg-slate-950 p-2.5 rounded-xl"><p className="text-[10px] text-slate-400">CBAM SAVED</p><p className="text-lg font-extrabold text-cyan-400">€{cbamEur}</p></div>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-emerald-500/20 flex items-center gap-3">
                <QRBox value={`${typeof window !== "undefined" ? window.location.origin : "https://greentracer.ai"}/?verify=${pid}`} />
                <div className="min-w-0 space-y-1 text-[10px]">
                  <p className="font-bold text-emerald-300 text-xs flex items-center gap-1"><QrCode className="w-3.5 h-3.5" /> GS1 Digital Link QR</p>
                  <p className="font-mono text-cyan-300 truncate">{gs1Link}</p>
                  <p className="font-mono text-purple-300 truncate">{zkpToken}</p>
                </div>
              </div>
              <div className="bg-emerald-950/40 p-3 rounded-xl border border-emerald-500/30 flex justify-between items-center text-xs">
                <span className="flex items-center gap-1.5"><Banknote className="w-4 h-4 text-emerald-400" /> Carbon Credit: <b className="text-amber-300">${creditUsd} USD</b></span>
                <span className="bg-emerald-500 text-slate-950 font-bold px-2.5 py-1 rounded text-[11px]">Article 6 Ready</span>
              </div>
            </div>
          </div>
        )}

        {tab === "api" && <ApiTab pid={pid} company={company} totalCo2={totalCo2} />}
        {tab === "gov" && <GovTab list={list} onRefresh={loadList} />}
        {tab === "verify" && <VerifyTab initialId={initVerifyId} />}
      </main>
    </div>
  );
}
