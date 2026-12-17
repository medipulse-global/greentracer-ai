import React from "react";
import { ShieldAlert, Flame, Snowflake, Calculator, FileCheck2, AlertTriangle } from "lucide-react";

export interface AuditState {
  rscId: string;
  buyerName: string;
  structTotal: number; structDone: number;
  elecTotal: number; elecDone: number;
  fireTotal: number; fireDone: number;
  boilerTotal: number; boilerDone: number;
  oshSC: boolean; oshTraining: boolean; oshHelpline: boolean;
  natGasM3: number; lpgKg: number; dieselL: number;
  noxPpm: number; soxPpm: number;
  steamOutT: number; condensateRecT: number;
  r22LeakKg: number; r410aLeakKg: number; r32LeakKg: number; r134aLeakKg: number;
  prodUnits: number; utilityCostUsd: number;
  rscProofHash: string; boilerProofHash: string; odsProofHash: string; costProofHash: string;
}

export function AuditModules({
  data,
  onChange,
  onProofUpload,
  totalCo2,
  country
}: {
  data: AuditState;
  onChange: (next: AuditState) => void;
  onProofUpload: (field: "rscProofHash" | "boilerProofHash" | "odsProofHash" | "costProofHash", file: File) => void;
  totalCo2: number;
  country: string;
}) {
  const totalFindings = data.structTotal + data.elecTotal + data.fireTotal + data.boilerTotal;
  const totalDone = data.structDone + data.elecDone + data.fireDone + data.boilerDone;
  const capPct = totalFindings > 0 ? Math.min(100, Math.round((totalDone / totalFindings) * 100)) : 100;

  const fuelCo2 = Number(((data.natGasM3 * 0.00202) + (data.lpgKg * 0.00298) + (data.dieselL * 0.00268)).toFixed(2));
  const condPct = data.steamOutT > 0 ? Math.min(100, Math.round((data.condensateRecT / data.steamOutT) * 100)) : 0;

  const odsCo2 = Number((
    (data.r22LeakKg * 1810 + data.r410aLeakKg * 2088 + data.r32LeakKg * 675 + data.r134aLeakKg * 1430) / 1000
  ).toFixed(2));

  const perUnitCo2Kg = data.prodUnits > 0 ? Number(((totalCo2 * 1000) / data.prodUnits).toFixed(3)) : 0;
  const perUnitCost = data.prodUnits > 0 ? Number((data.utilityCostUsd / data.prodUnits).toFixed(3)) : 0;

  return (
    <div className="space-y-4">
      <div className="bg-slate-950 p-3.5 rounded-xl border border-emerald-500/30 space-y-3 text-xs">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="font-bold text-emerald-300 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            {country === "Bangladesh" ? "1. RSC Bangladesh CAP Progress & OSH Tracker" : "1. ILO-IFC / Accord Safety CAP Progress"}
          </span>
          <span className="bg-emerald-900/70 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
            CAP Completion: {capPct}% ({totalDone}/{totalFindings} Closed)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <span className="text-slate-400 block text-[11px]">RSC / Accord Factory ID</span>
            <input value={data.rscId} onChange={(e) => onChange({ ...data, rscId: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono text-emerald-300" />
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Target Buyer (e.g. Takko, H&M, Zara)</span>
            <input value={data.buyerName} onChange={(e) => onChange({ ...data, buyerName: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
          <div className="bg-slate-900 p-2 rounded border border-slate-800">
            <span className="text-slate-300 font-semibold block">Structural (Done/Tot)</span>
            <div className="flex gap-1 mt-1">
              <input type="number" value={data.structDone} onChange={(e) => onChange({ ...data, structDone: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-emerald-400" />
              <input type="number" value={data.structTotal} onChange={(e) => onChange({ ...data, structTotal: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5" />
            </div>
          </div>
          <div className="bg-slate-900 p-2 rounded border border-slate-800">
            <span className="text-slate-300 font-semibold block">Electrical (Done/Tot)</span>
            <div className="flex gap-1 mt-1">
              <input type="number" value={data.elecDone} onChange={(e) => onChange({ ...data, elecDone: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-emerald-400" />
              <input type="number" value={data.elecTotal} onChange={(e) => onChange({ ...data, elecTotal: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5" />
            </div>
          </div>
          <div className="bg-slate-900 p-2 rounded border border-slate-800">
            <span className="text-slate-300 font-semibold block">Fire & FADS (Done/Tot)</span>
            <div className="flex gap-1 mt-1">
              <input type="number" value={data.fireDone} onChange={(e) => onChange({ ...data, fireDone: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-emerald-400" />
              <input type="number" value={data.fireTotal} onChange={(e) => onChange({ ...data, fireTotal: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5" />
            </div>
          </div>
          <div className="bg-slate-900 p-2 rounded border border-slate-800">
            <span className="text-slate-300 font-semibold block">Boiler Safety (Done/Tot)</span>
            <div className="flex gap-1 mt-1">
              <input type="number" value={data.boilerDone} onChange={(e) => onChange({ ...data, boilerDone: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-emerald-400" />
              <input type="number" value={data.boilerTotal} onChange={(e) => onChange({ ...data, boilerTotal: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
          <label className="flex items-center gap-1"><input type="checkbox" checked={data.oshSC} onChange={(e) => onChange({ ...data, oshSC: e.target.checked })} /> Safety Committee (DIFE)</label>
          <label className="flex items-center gap-1"><input type="checkbox" checked={data.oshTraining} onChange={(e) => onChange({ ...data, oshTraining: e.target.checked })} /> 8-Module RSC Training</label>
          <label className="flex items-center gap-1"><input type="checkbox" checked={data.oshHelpline} onChange={(e) => onChange({ ...data, oshHelpline: e.target.checked })} /> OSH Helpline & Grievance</label>
        </div>

        <div className="bg-slate-900 p-2 rounded border border-slate-800 flex flex-wrap justify-between items-center gap-2">
          <span className="text-[11px] text-slate-400">Upload RSC CAP Closure / LoR PDF:</span>
          <input type="file" accept=".pdf,.xlsx,.csv,.jpg,.png" onChange={(e) => e.target.files?.[0] && onProofUpload("rscProofHash", e.target.files[0])} className="text-[10px] text-slate-300" />
          {data.rscProofHash && <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1"><FileCheck2 className="w-3 h-3" /> SHA256: {data.rscProofHash}</span>}
        </div>
      </div>

      <div className="bg-slate-950 p-3.5 rounded-xl border border-amber-500/30 space-y-3 text-xs">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="font-bold text-amber-300 flex items-center gap-1.5"><Flame className="w-4 h-4" /> 2. Generator, Boiler Flue Gas & Condensate Recovery</span>
          <span className="text-[11px] text-amber-200 font-semibold">Fuel Scope-1: {fuelCo2}t • Condensate: {condPct}%</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
          <div><span className="text-slate-400 block">Natural Gas (m³)</span><input type="number" value={data.natGasM3} onChange={(e) => onChange({ ...data, natGasM3: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono" /></div>
          <div><span className="text-slate-400 block">LPG Gas (kg)</span><input type="number" value={data.lpgKg} onChange={(e) => onChange({ ...data, lpgKg: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono" /></div>
          <div><span className="text-slate-400 block">Diesel Gen/Boiler (L)</span><input type="number" value={data.dieselL} onChange={(e) => onChange({ ...data, dieselL: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono" /></div>
          <div><span className="text-slate-400 block">Boiler Steam Output (t)</span><input type="number" value={data.steamOutT} onChange={(e) => onChange({ ...data, steamOutT: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono text-cyan-300" /></div>
          <div><span className="text-slate-400 block">Condensate Recovered (t)</span><input type="number" value={data.condensateRecT} onChange={(e) => onChange({ ...data, condensateRecT: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono text-emerald-300" /></div>
          <div>
            <span className="text-slate-400 block">Flue Gas NOx/SOx (ppm)</span>
            <div className="flex gap-1 mt-0.5">
              <input type="number" value={data.noxPpm} onChange={(e) => onChange({ ...data, noxPpm: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 font-mono" />
              <input type="number" value={data.soxPpm} onChange={(e) => onChange({ ...data, soxPpm: Number(e.target.value) || 0 })} className="w-1/2 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 font-mono" />
            </div>
          </div>
        </div>

        <div className="bg-slate-900 p-2 rounded border border-slate-800 flex flex-wrap justify-between items-center gap-2">
          <span className="text-[11px] text-slate-400">Upload Gas Bill / DoE Stack Emission PDF:</span>
          <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => e.target.files?.[0] && onProofUpload("boilerProofHash", e.target.files[0])} className="text-[10px] text-slate-300" />
          {data.boilerProofHash && <span className="text-[10px] font-mono text-emerald-400">SHA256: {data.boilerProofHash}</span>}
        </div>
      </div>

      {/* ৩. AC / CHILLER ODS & REFRIGERANT INVENTORY (HIGG FEM) */}
      <div className="bg-slate-950 p-3.5 rounded-xl border border-cyan-500/30 space-y-3 text-xs">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="font-bold text-cyan-300 flex items-center gap-1.5"><Snowflake className="w-4 h-4" /> 3. AC / Chiller ODS & Refrigerant Leakage (Higg FEM)</span>
          <span className="text-[11px] text-cyan-200 font-semibold">Fugitive GWP CO₂e: {odsCo2}t</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
          <div><span className="text-rose-300 block">R-22 Leak (kg) [ODS]</span><input type="number" step="0.1" value={data.r22LeakKg} onChange={(e) => onChange({ ...data, r22LeakKg: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-rose-500/40 rounded px-2 py-1 mt-0.5 font-mono text-rose-300" /></div>
          <div><span className="text-slate-400 block">R-410A Leak (kg)</span><input type="number" step="0.1" value={data.r410aLeakKg} onChange={(e) => onChange({ ...data, r410aLeakKg: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono" /></div>
          <div><span className="text-emerald-300 block">R-32 Leak (kg) [Eco]</span><input type="number" step="0.1" value={data.r32LeakKg} onChange={(e) => onChange({ ...data, r32LeakKg: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono" /></div>
          <div><span className="text-slate-400 block">R-134a Chiller (kg)</span><input type="number" step="0.1" value={data.r134aLeakKg} onChange={(e) => onChange({ ...data, r134aLeakKg: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono" /></div>
        </div>

        {data.r22LeakKg > 0 && (
          <p className="text-[11px] text-rose-300 bg-rose-950/60 border border-rose-500/30 p-2 rounded flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> R-22 (HCFC-22) is an Ozone Depleting Substance (ODP &gt; 0). Phase-out to R-32/R-410A required by DoE.
          </p>
        )}

        <div className="bg-slate-900 p-2 rounded border border-slate-800 flex flex-wrap justify-between items-center gap-2">
          <span className="text-[11px] text-slate-400">Upload ODS Register / AC Leak Logbook:</span>
          <input type="file" accept=".pdf,.xlsx,.csv,.jpg,.png" onChange={(e) => e.target.files?.[0] && onProofUpload("odsProofHash", e.target.files[0])} className="text-[10px] text-slate-300" />
          {data.odsProofHash && <span className="text-[10px] font-mono text-emerald-400">SHA256: {data.odsProofHash}</span>}
        </div>
      </div>

      {/* ৪. PER-PRODUCT CARBON & UTILITY COST CALCULATOR */}
      <div className="bg-slate-950 p-3.5 rounded-xl border border-purple-500/30 space-y-2 text-xs">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="font-bold text-purple-300 flex items-center gap-1.5"><Calculator className="w-4 h-4" /> 4. Per-Product Carbon &amp; Utility Cost</span>
          <span className="text-[11px] text-purple-200 font-bold">{perUnitCo2Kg} kg CO₂e / unit • ${perUnitCost} / unit</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
          <div><span className="text-slate-400 block">Total Output (pcs/kg/t)</span><input type="number" value={data.prodUnits} onChange={(e) => onChange({ ...data, prodUnits: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono" /></div>
          <div><span className="text-slate-400 block">Total Utility &amp; Fuel Cost ($)</span><input type="number" value={data.utilityCostUsd} onChange={(e) => onChange({ ...data, utilityCostUsd: Number(e.target.value) || 0 })} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-0.5 font-mono" /></div>
          <div className="flex flex-col justify-end">
            <input type="file" accept=".pdf,.xlsx,.csv" onChange={(e) => e.target.files?.[0] && onProofUpload("costProofHash", e.target.files[0])} className="text-[10px] text-slate-400" />
            {data.costProofHash && <span className="text-[10px] font-mono text-emerald-400">SHA256: {data.costProofHash}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
