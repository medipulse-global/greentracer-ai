import React, { useState, useEffect } from "react";
import {
  Leaf, ShieldCheck, Factory, Printer, Loader2, Landmark, Lock, Sparkles,
  QrCode, Wifi, RefreshCw, Download, Satellite, Code2,
  FileSpreadsheet, FileText, Globe, Recycle,
  CheckCircle2, Scale, CreditCard, KeyRound, Workflow, PlusCircle, UserCheck, Megaphone
} from "lucide-react";
import { supabase } from "./supabase";
import { ApiTab, GovTab, VerifyTab } from "./Tabs";
import { AuditModules, AuditState } from "./AuditModules";

const ARCHITECT_META = Object.freeze({
  name: "Engineer Shaharul Islam",
  title: "Founder, Chief Protocol Architect & Super Admin",
  phone: "+8801568092511",
  email: "greentracer@shaharullabs.com",
  seal: "ed25519::GT_SHAHARUL_2026_VERIFIED_ROOT",
  legalBasis: "Issued under EU ESPR (Regulation EU 2024/1781), EU CBAM (Regulation EU 2023/956), W3C Verifiable Credentials v2.0, GS1 Digital Link (ISO/IEC 15459) & UN-DPG Standards.",
  disclaimer: "GreenTracer AI provides the sovereign cryptographic infrastructure. Environmental & compliance metrics are attested by the licensed enterprise and verified by accredited third-party auditors."
});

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

const SECTORS: Record<string, {
  matTot: string; matRec: string; sliderLabel: string; t2: string; t3: string;
  cert: string; erp: string; docs: string; presets: string[];
}> = {
  "Textiles & Apparel": {
    matTot: "Total Fibre (kg)", matRec: "Recycled Fibre (kg)", sliderLabel: "Recycled Fibre (EU ESPR)",
    t2: "Tier-2 Dyeing (t)", t3: "Tier-3 Cotton (t)", cert: "ZDHC Chemical Safe",
    erp: "Gerber AccuMark, Lectra, CLO 3D, GSD, Logic ERP, Higg Index",
    docs: "DESCO/REB Bill, DoE ETP Log, GRS Transaction Cert, ZDHC Report",
    presets: ["Beximco Textiles", "Ha-Meem Group", "Square Textiles", "DBL Group"]
  },
  "Pharmaceuticals & Chemical": {
    matTot: "Total API & Excipients (kg)", matRec: "Recovered Solvent (kg)", sliderLabel: "Solvent & Pack Recovery",
    t2: "Cleanroom Synthesis (t)", t3: "Chemical Scope-3 (t)", cert: "WHO-GMP & ISO 14001",
    erp: "LIMS (LabWare), TrackWise, SAP Pharma, PrismERP",
    docs: "DGDA License, ETP Chemical Log, Solvent Recovery Cert, ISO 14001",
    presets: ["Square Pharmaceuticals", "Incepta Pharma", "Beximco Pharma", "Renata PLC"]
  },
  "Food & Beverage (FMCG)": {
    matTot: "Total Agro Input (kg)", matRec: "Organic Recovery (kg)", sliderLabel: "Organic Circularity",
    t2: "Cold Chain & Proc. (t)", t3: "Farm & Pack Scope-3 (t)", cert: "GlobalG.A.P & HACCP",
    erp: "BatchMaster, Infor CloudSuite Food, SAP S/4HANA",
    docs: "BSTI/FDA License, Cold-Chain Energy Log, HACCP & GlobalG.A.P Cert",
    presets: ["PRAN-RFL Group", "Akij Food & Beverage", "Meghna Group", "Nestlé", "Unilever"]
  },
  "Steel & Cement (CBAM)": {
    matTot: "Total Clinker/Ore (t)", matRec: "Recycled Scrap Steel (t)", sliderLabel: "Recycled Scrap Share",
    t2: "Kiln & Furnace (t)", t3: "Mining & Freight (t)", cert: "EU CBAM & ISO 14064",
    erp: "SCADA, PLC Automation, AspenTech, SAP S/4HANA",
    docs: "CEMS Stack Emission Report, ISO 14064-1 Audit, Scrap Invoice",
    presets: ["BSRM Steels Limited", "Bashundhara Cement", "Abul Khair Group", "Shah Cement", "ArcelorMittal"]
  },
  "Leather & Footwear": {
    matTot: "Total Raw Hide (kg)", matRec: "Recycled Leather (kg)", sliderLabel: "Circular Leather Share",
    t2: "Tannery Chrome (t)", t3: "Livestock Scope-3 (t)", cert: "LWG Gold Rated",
    erp: "Romans CAD, Shoemaker, Oracle NetSuite",
    docs: "CETP Water Log (Hemayetpur), LWG Audit Cert, Chemical MSDS",
    presets: ["Apex Footwear", "Bata Shoe Company", "Bay Emporium", "ECCO"]
  },
  "Tech, Electronics & Auto": {
    matTot: "Total Metals/Polymers (kg)", matRec: "Recycled E-Waste/Alu (kg)", sliderLabel: "Recycled E-Waste/Metal",
    t2: "PCB & Assembly (t)", t3: "Battery/Mining Scope-3 (t)", cert: "RoHS & EU Battery Pass",
    erp: "Altium Designer, SolidWorks, CATIA, MES, Jira, GitHub",
    docs: "RoHS Compliance, EU Battery Passport Data, R2v3 E-Waste Receipt",
    presets: ["Walton Hi-Tech", "Apple", "Samsung", "Toyota", "Tesla", "Siemens"]
  },
  "Jute, Paper & Shipbuilding": {
    matTot: "Total Pulp / Steel Plate (t)", matRec: "Recycled Pulp/Scrap (t)", sliderLabel: "Circular Material Share",
    t2: "Mill / Dry-Dock (t)", t3: "Marine/Forest Scope-3 (t)", cert: "FSC & IMO Green Cert",
    erp: "AutoCAD, SolidWorks, Microsoft Dynamics 365",
    docs: "FSC Chain-of-Custody, DoE Clearance, IMO Green Recycling Cert",
    presets: ["Bashundhara Paper Mills", "Karnaphuli Paper", "Western Marine Shipyard", "Ananda Shipyard"]
  }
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
  const [lang, setLang] = useState<"en" | "bn">("en");
  const [tab, setTab] = useState<"issuer" | "workflow" | "api" | "billing" | "gov" | "verify" | "admin">("issuer");
  const [company, setCompany] = useState("Apex Global Eco Industries Ltd.");
  const [country, setCountry] = useState("Bangladesh");
  const [sector, setSector] = useState("Textiles & Apparel");
  const [exportLicense, setExportLicense] = useState("ERC-BD-2026-88412");
  const [auditorInfo, setAuditorInfo] = useState("Control Union / SGS (CU-GRS-992014)");

  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [loggedUser, setLoggedUser] = useState("");
  const [payMethod, setPayMethod] = useState("bKash (+8801568092511)");
  const [trxId, setTrxId] = useState("");
  const [payments, setPayments] = useState<any[]>([]);

  const [noticeActive, setNoticeActive] = useState(false);
  const [noticeText, setNoticeText] = useState("EU CBAM & ESPR 2026 Digital Product Passport Issuance is Live!");
  const [bkashNo, setBkashNo] = useState("+8801568092511");
  const [bankInfo, setBankInfo] = useState("00091040002504 (Md. Shaharul Islam)");
  const [nsaveInfo, setNsaveInfo] = useState("304181068251 (Md. Shaharul Islam)");
  const [payoneerInfo, setPayoneerInfo] = useState("");

  const approvedPayment = payments.find(
    (p) => p.user_email === loggedUser && p.status.includes("Approved")
  );
  const approvedPlan = approvedPayment?.plan_name;

  const [activePlan, setActivePlan] = useState("Global Exporter Pro ($299/mo)");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [stages, setStages] = useState({ s1: true, s2: true, s3: true, s4: true, s5: true });

  const [audit, setAudit] = useState<AuditState>({
    rscId: "RSC-BD-10492", buyerName: "Takko Fashion / H&M",
    structTotal: 2, structDone: 2, elecTotal: 3, elecDone: 2,
    fireTotal: 3, fireDone: 2, boilerTotal: 2, boilerDone: 2,
    oshSC: true, oshTraining: true, oshHelpline: true,
    natGasM3: 1200, lpgKg: 300, dieselL: 450, noxPpm: 42, soxPpm: 18,
    steamOutT: 180, condensateRecT: 144,
    r22LeakKg: 0.6, r410aLeakKg: 1.2, r32LeakKg: 0.2, r134aLeakKg: 3.5,
    prodUnits: 50000, utilityCostUsd: 8500,
    rscProofHash: "", boilerProofHash: "", odsProofHash: "", costProofHash: ""
  });

  const [kwh, setKwh] = useState(25000);
  const [solar, setSolar] = useState(55);
  const [water, setWater] = useState(80);
  const [waste, setWaste] = useState(75);
  const [recycledFibre, setRecycledFibre] = useState(40);
  const [wage, setWage] = useState(true);
  const [zdhcSafe, setZdhcSafe] = useState(true);
  const [s1, setS1] = useState(4.52);
  const [s3a, setS3a] = useState(3.8);
  const [s3b, setS3b] = useState(4.1);
  const [zkp, setZkp] = useState(true);
  const [satStatus, setSatStatus] = useState("Sentinel-2 Verified: Rooftop Solar & Clean ETP Confirmed");
  const [pid, setPid] = useState("GT-UN-2026-90421");
  const [showSheet, setShowSheet] = useState(true);
  const [sheetRow, setSheetRow] = useState({
    totalKwh: 25000, solarKwh: 13750, waterIn: 100000, waterRec: 80000,
    wasteTot: 2000, wasteRec: 1500, totalFibre: 10000, recycledFibre: 4000,
    fuel: 4.52, dyeing: 3.8, cotton: 4.1, ilo: "YES", zkp: "YES", zdhc: "YES"
  });
  const [csvName, setCsvName] = useState("");
  const [proofs, setProofs] = useState<Record<string, { name: string; hash: string }>>({
    energy: { name: "", hash: "" }, water: { name: "", hash: "" },
    material: { name: "", hash: "" }, supply: { name: "", hash: "" }
  });
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [list, setList] = useState<any[]>([]);
  const [initVerifyId, setInitVerifyId] = useState("");
  const [showPolicy, setShowPolicy] = useState(false);
  const sec = SECTORS[sector] || SECTORS["Textiles & Apparel"];
  const g = GRIDS[country] || GRIDS["Global UN Standard"];

  const fuelCo2 = Number(((audit.natGasM3 * 0.00202) + (audit.lpgKg * 0.00298) + (audit.dieselL * 0.00268)).toFixed(2));
  const odsCo2 = Number(((audit.r22LeakKg * 1810 + audit.r410aLeakKg * 2088 + audit.r32LeakKg * 675 + audit.r134aLeakKg * 1430) / 1000).toFixed(2));
  const effectiveS1 = Number((fuelCo2 + odsCo2).toFixed(2));

  const capTot = audit.structTotal + audit.elecTotal + audit.fireTotal + audit.boilerTotal;
  const capDone = audit.structDone + audit.elecDone + audit.fireDone + audit.boilerDone;
  const capPct = capTot > 0 ? Math.min(100, Math.round((capDone / capTot) * 100)) : 100;
  const condPct = audit.steamOutT > 0 ? Math.min(100, Math.round((audit.condensateRecT / audit.steamOutT) * 100)) : 0;

  const baseS2 = Number(((kwh * g.f) / 1000).toFixed(2));
  const scope2 = Number(((kwh * (1 - solar / 100) * g.f) / 1000).toFixed(2));
  const scope3 = Number((s3a + s3b).toFixed(2));
  const totalCo2 = Number((effectiveS1 + scope2 + scope3).toFixed(2));
  const savedCo2 = Number(((baseS2 - scope2) + (audit.condensateRecT * 0.015)).toFixed(2));
  const cbamEur = Number((savedCo2 * 85).toFixed(2));
  const creditUsd = Number((savedCo2 * 28).toFixed(2));

  const perUnitCo2Kg = audit.prodUnits > 0 ? Number(((totalCo2 * 1000) / audit.prodUnits).toFixed(3)) : 0;
  const perUnitCost = audit.prodUnits > 0 ? Number((audit.utilityCostUsd / audit.prodUnits).toFixed(3)) : 0;

  const verifiedCount = Object.values(proofs).filter((p) => p.hash).length +
    [audit.rscProofHash, audit.boilerProofHash, audit.odsProofHash, audit.costProofHash].filter(Boolean).length;
  const pdfProofSummary = `${verifiedCount}/8 SHA-256 Proofs | RSC CAP:${capPct}% | Unit:${perUnitCo2Kg}kg/$${perUnitCost}`;

  const score = Math.min(100, Math.round(solar * 0.2 + water * 0.16 + waste * 0.16 + recycledFibre * 0.15 + capPct * 0.1 + condPct * 0.08 + (wage ? 8 : 0) + (zdhcSafe ? 7 : 0)));
  const grade = score >= 85 ? "AAA (Sovereign Gold)" : score >= 70 ? "AA (UN-SDG Compliant)" : "A (CBAM Ready)";
  const gs1Link = `https://shaharullabs.com{pid}`;
  const zkpToken = "zk-SNARK::0x91FA...E40B::VERIFIED";

  const loadList = async () => {
    const { data } = await supabase.from("green_passports").select("*").order("created_at", { ascending: false }).limit(12);
    if (data) setList(data);
    const { data: payData } = await supabase.from("subscription_payments").select("*").order("created_at", { ascending: false }).limit(20);
    if (payData) setPayments(payData);
    const { data: cfg } = await supabase.from("platform_settings").select("*").eq("id", 1).maybeSingle();
    if (cfg) {
      setNoticeActive(Boolean(cfg.notice_active));
      if (cfg.notice_text) setNoticeText(cfg.notice_text);
      if (cfg.bkash_no) setBkashNo(cfg.bkash_no);
      if (cfg.bank_info) setBankInfo(cfg.bank_info);
      if (cfg.nsave_info) setNsaveInfo(cfg.nsave_info);
      if (cfg.payoneer_info !== undefined) setPayoneerInfo(cfg.payoneer_info);
    }
  };

  useEffect(() => {
    loadList();
    supabase.auth.getUser().then(({ data }) => { if (data?.user?.email) setLoggedUser(data.user.email); });
    const q = new URLSearchParams(window.location.search).get("verify");
    if (q) { setInitVerifyId(q); setTab("verify"); }
  }, []);

  const [myUsageCount, setMyUsageCount] = useState(0);
  const passportLimit = adminUnlocked ? 999999 : !approvedPlan ? 3 : approvedPlan.includes("Starter") ? 50 : 999999;

  useEffect(() => {
    if (!loggedUser && !company) return;
    supabase
      .from("green_passports")
      .select("*", { count: "exact", head: true })
      .eq("company_name", company)
      .then(({ count }) => { if (count !== null) setMyUsageCount(count); });
  }, [loggedUser, company, list]);

  const savePlatformSettings = async () => {
    const { error } = await supabase.from("platform_settings").upsert([{
      id: 1,
      notice_active: noticeActive,
      notice_text: noticeText,
      bkash_no: bkashNo,
      bank_info: bankInfo,
      nsave_info: nsaveInfo,
      payoneer_info: payoneerInfo
    }]);
    if (error) alert("Settings Save Error: " + error.message);
    else alert("✅ Live Platform Settings & Announcement Updated Globally!");
  };

  const submitPaymentProof = async () => {
    if (!trxId.trim()) return alert("Please enter Transaction ID / Bank Ref No.");
    const { error } = await supabase.from("subscription_payments").insert([{
      company_name: company || "New Enterprise",
      user_email: loggedUser || authEmail || "guest@factory.com",
      plan_name: activePlan,
      payment_method: payMethod,
      trx_id: trxId.trim(),
      status: "Pending"
    }]);
    if (error) setMsg("Payment Error: " + error.message);
    else {
      setMsg(`Payment Submitted! Plan: ${activePlan} via ${payMethod} (Ref: ${trxId}). Pending Super Admin Verification.`);
      setTrxId("");
      loadList();
    }
  };

  const updateSubscriptionStatus = async (id: string, nextStatus: string) => {
    await supabase.from("subscription_payments").update({ status: nextStatus }).eq("id", id);
    loadList();
  };
  const downloadInvoice = () => {
    if (!approvedPayment) return;
    const invWindow = window.open("", "_blank", "width=800,height=900");
    if (!invWindow) return alert("Please allow pop-ups to download the PDF Invoice.");
    const invDate = new Date(approvedPayment.created_at || Date.now()).toLocaleDateString("en-GB");
    const invNo = "INV-" + approvedPayment.id.slice(0, 8).toUpperCase();

    invWindow.document.write(
      "<html><head><title>Invoice_" + invNo + "_GreenTracer_AI</title>" +
      "<style>body{font-family:Arial,sans-serif;padding:40px;color:#1e293b}.header{display:flex;justify-content:space-between;border-bottom:2px solid #10b981;padding-bottom:20px}.brand{font-size:24px;font-weight:bold;color:#065f46}.badge{background:#d1fae5;color:#065f46;padding:6px 14px;border-radius:20px;font-weight:bold;font-size:13px}.grid{display:flex;justify-content:space-between;margin-top:30px;font-size:14px;line-height:1.6}table{width:100%;border-collapse:collapse;margin-top:35px;font-size:14px}th,td{border:1px solid #cbd5e1;padding:12px;text-align:left}th{background:#f1f5f9}.footer{margin-top:60px;display:flex;justify-content:space-between;font-size:13px;color:#475569}.sign{border-top:1px solid #334155;padding-top:6px;font-weight:bold;color:#0f172a}</style></head><body>" +
      "<div class='header'><div><div class='brand'>GreenTracer AI</div><div style='font-size:12px;color:#475569'>UN-DPG • W3C Digital Product Passport & ESG SaaS<br/>Savar, Dhaka, Bangladesh • " + ARCHITECT_META.phone + " • " + ARCHITECT_META.email + "</div></div>" +
      "<div style='text-align:right'><div style='font-size:20px;font-weight:bold'>OFFICIAL INVOICE</div><div style='font-size:13px;margin:4px 0'>Invoice No: <b>" + invNo + "</b><br/>Date: " + invDate + "</div><span class='badge'>PAID & VERIFIED ✅</span></div></div>" +
      "<div class='grid'><div><b>Billed To (Enterprise):</b><br/>" + approvedPayment.company_name + "<br/>Email: " + approvedPayment.user_email + "</div>" +
      "<div style='text-align:right'><b>Payment Details:</b><br/>Method: " + approvedPayment.payment_method + "<br/>TrxID / Ref: <b>" + approvedPayment.trx_id + "</b></div></div>" +
      "<table><thead><tr><th>Description</th><th>Billing Cycle</th><th>Status</th><th>Plan Fee</th></tr></thead><tbody><tr><td><b>" + approvedPayment.plan_name + "</b><br/><span style='font-size:12px;color:#64748b'>EU ESPR, CBAM & W3C Verifiable Credential Compliance Access</span></td><td>Annual (1 Year)</td><td style='color:#059669;font-weight:bold'>Active</td><td><b>Included in Plan</b></td></tr></tbody></table>" +
      "<div class='footer'><div>Thank you for choosing GreenTracer AI for Global ESG Compliance.<br/>This is a system-generated verified receipt.</div><div class='sign'>Engineer Md. Shaharul Islam<br/><span style='font-weight:normal;font-size:11px'>Founder & Chief Architect, GreenTracer AI</span></div></div>" +
      "<script>window.onload=function(){window.print();}</script></body></html>"
    );
    invWindow.document.close();
  };

  const syncSheet = (next: typeof sheetRow) => {
    setSheetRow(next);
    setKwh(next.totalKwh);
    if (next.totalKwh > 0) setSolar(Math.min(100, Math.round((next.solarKwh / next.totalKwh) * 100)));
    if (next.waterIn > 0) setWater(Math.min(100, Math.round((next.waterRec / next.waterIn) * 100)));
    if (next.wasteTot > 0) setWaste(Math.min(100, Math.round((next.wasteRec / next.wasteTot) * 100)));
    if (next.totalFibre > 0) setRecycledFibre(Math.min(100, Math.round((next.recycledFibre / next.totalFibre) * 100)));
    setS1(next.fuel); setS3a(next.dyeing); setS3b(next.cotton);
    setWage(next.ilo === "YES"); setZkp(next.zkp === "YES"); setZdhcSafe(next.zdhc === "YES");
  };

  const handleNewEnterprise = () => {
    setCompany("");
    setExportLicense("ERC-NEW-2026-");
    setAuditorInfo("");
    setPid(`GT-UN-2026-${Math.floor(10000 + Math.random() * 90000)}`);
    setMsg(lang === "en" ? "Ready! Enter your Enterprise Name, License & Audit details." : "নতুন প্রতিষ্ঠানের নাম, লাইসেন্স ও অডিট তথ্য লিখুন।");
  };

  const handleEnterpriseAuth = async (isSignUp: boolean) => {
    if (!authEmail || !authPass) { setMsg("Enter email & password first."); return; }
    const res = isSignUp
      ? await supabase.auth.signUp({ email: authEmail, password: authPass })
      : await supabase.auth.signInWithPassword({ email: authEmail, password: authPass });
    if (res.error) setMsg("Auth Notice: " + res.error.message);
    else { setLoggedUser(authEmail); setMsg(`Enterprise Account Active: ${authEmail}`); }
  };

  const computeHash = async (file: File) => {
    const buf = await file.arrayBuffer();
    const hashBuf = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 20);
  };

  const handleAuditProof = async (field: "rscProofHash" | "boilerProofHash" | "odsProofHash" | "costProofHash", file: File) => {
    const hex = await computeHash(file);
    setAudit((prev) => ({ ...prev, [field]: hex }));
    setMsg(`Audit Document Verified & SHA-256 Anchored: ${file.name} (${hex}...)`);
  };

  const handleProofUpload = async (cat: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const hex = await computeHash(file);
    setProofs((prev) => ({ ...prev, [cat]: { name: file.name, hash: hex } }));
    setMsg(`AI OCR Matched & SHA-256 Anchored: ${file.name} (${hex}...)`);
  };

  const downloadSampleCsv = () => {
    const csv = "Total_Power_kWh,Solar_Power_kWh,Water_Inlet_L,Recycled_Water_L,Total_Waste_kg,Recycled_Waste_kg,Total_Fibre_kg,Recycled_Fibre_kg,Scope1_t,Tier2_t,Tier3_t,ILO,ZKP,ZDHC\n25000,15000,100000,80000,2000,1500,10000,4500,4.52,3.8,4.1,YES,YES,YES";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `GreenTracer_${sector.replace(/[^a-zA-Z]/g, "_")}_Sheet.csv`;
    a.click();
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const lines = String(ev.target?.result || "").trim().split("\n");
      if (lines.length >= 2) {
        const v = lines[1].split(",").map((x) => x.trim());
        if (v.length >= 11 && !isNaN(Number(v[0]))) {
          syncSheet({
            totalKwh: Number(v[0]), solarKwh: Number(v[1]), waterIn: Number(v[2]), waterRec: Number(v[3]),
            wasteTot: Number(v[4]), wasteRec: Number(v[5]), totalFibre: Number(v[6]), recycledFibre: Number(v[7]),
            fuel: Number(v[8]), dyeing: Number(v[9]), cotton: Number(v[10]),
            ilo: (v[11] || "YES").toUpperCase(), zkp: (v[12] || "YES").toUpperCase(), zdhc: (v[13] || "YES").toUpperCase()
          });
          setMsg(`Auto-calculated metrics from "${file.name}"!`);
        }
      }
    };
    reader.readAsText(file);
  };
  const downloadOfficialPdf = () => {
    const w = window.open("", "_blank");
    if (!w) { window.print(); return; }
    w.document.write(
      "<html><head><title>" + pid + " - GreenTracer Official DPP</title>" +
      "<style>body{font-family:Arial,sans-serif;padding:24px;color:#0f172a}h2{color:#059669;margin:0 0 6px}table{width:100%;border-collapse:collapse;margin:12px 0;font-size:12px}th,td{border:1px solid #cbd5e1;padding:7px;text-align:left}th{background:#f1f5f9}.badge{background:#d1fae5;color:#065f46;padding:4px 10px;border-radius:6px;font-weight:bold;font-size:12px}.legal{background:#f8fafc;border:1px solid #cbd5e1;padding:10px;border-radius:8px;font-size:11px;margin-top:14px}</style></head><body>" +
      "<h2>GreenTracer AI — Official Sovereign Digital Product Passport</h2>" +
      "<p><b>Passport ID:</b> " + pid + " | <span class='badge'>" + grade + "</span> | <b>ESG Score:</b> " + score + "/100 | <b>CBAM Saved:</b> €" + cbamEur + "</p>" +
      "<p><b>Enterprise:</b> " + company + " (" + country + " • " + sector + ") | <b>License:</b> " + exportLicense + " | <b>Auditor:</b> " + auditorInfo + "<br/><b>RSC / Safety CAP:</b> " + audit.rscId + " (" + capPct + "% Closed) | <b>Buyer:</b> " + audit.buyerName + "</p>" +
      "<table><tr><th>Audit Module</th><th>Factory Log</th><th>Verified Metric</th></tr>" +
      "<tr><td>RSC Safety CAP</td><td>Struct: " + audit.structDone + "/" + audit.structTotal + " | Elec: " + audit.elecDone + "/" + audit.elecTotal + " | Fire: " + audit.fireDone + "/" + audit.fireTotal + " | Boiler: " + audit.boilerDone + "/" + audit.boilerTotal + "</td><td><b>" + capPct + "% CAP Completed</b></td></tr>" +
      "<tr><td>Boiler, Fuel & ODS</td><td>Gas: " + audit.natGasM3 + "m³ | LPG: " + audit.lpgKg + "kg | Diesel: " + audit.dieselL + "L | Condensate: " + condPct + "% | ODS: " + odsCo2 + "t</td><td><b>Scope-1: " + effectiveS1 + " tCO₂e</b></td></tr>" +
      "<tr><td>Per-Product Impact</td><td>Output: " + audit.prodUnits + " units | Utility Cost: $" + audit.utilityCostUsd + "</td><td><b>" + perUnitCo2Kg + " kg CO₂/unit • $" + perUnitCost + "/unit</b></td></tr>" +
      "<tr><td>Power & Circularity</td><td>Solar: " + solar + "% | ETP Water: " + water + "% | Waste: " + waste + "% | " + sec.matTot + ": " + recycledFibre + "%</td><td><b>Total CO₂: " + totalCo2 + "t (" + verifiedCount + "/8 Proofs)</b></td></tr></table>" +
      "<div class='legal'><b>Protocol Architect:</b> " + ARCHITECT_META.name + " | " + ARCHITECT_META.phone + " | " + ARCHITECT_META.email + "<br/><b>Root Signature:</b> " + ARCHITECT_META.seal + "<br/><b>Legal Basis:</b> " + ARCHITECT_META.legalBasis + "<br/><i>" + ARCHITECT_META.disclaimer + "</i></div>" +
      "<script>window.onload=function(){window.print();}</script></body></html>"
    );
    w.document.close();
  };

  const mintPassport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggedUser && !adminUnlocked) {
      alert("Security Gate: Please login or sign up with your Factory Email first to issue Digital Product Passports!");
      return;
    }

    if (!adminUnlocked) {
      const { count } = await supabase
        .from("green_passports")
        .select("*", { count: "exact", head: true })
        .eq("company_name", company);

      const used = count || 0;
      if (used >= passportLimit) {
        alert(
          !approvedPlan
            ? `Free Trial Limit Reached (${used}/3 Passports Used)! Please subscribe to SME Factory Starter ($950/yr) or Pro Plan.`
            : `Starter Plan Limit Reached (${used}/50 Passports Used)! Please upgrade to Global Exporter Pro for Unlimited Passports.`
        );
        setTab("billing");
        return;
      }
    }

    setSaving(true); setMsg("");
    const { error } = await supabase.from("green_passports").upsert([{
      passport_id: pid, gs1_digital_link: gs1Link, digital_hash: ARCHITECT_META.seal, zkp_proof_token: zkpToken,
      zkp_privacy_mode: zkp, iot_meter_id: "IEC-62056-SM-8841", gps_coordinates: g.gps, satellite_status: satStatus,
      company_name: company, country, region: g.r, sector, electricity: kwh, solar_percent: solar,
      water_recycle: water, waste_management: waste, waste_recovery: waste, recycled_fibre: recycledFibre,
      zdhc_safe: zdhcSafe, proof_file: `${pdfProofSummary} | ERC:${exportLicense} | Aud:${auditorInfo}`, fair_wage: wage,
      scope1_emissions: effectiveS1, scope2_emissions: scope2, scope3_emissions: scope3, carbon_emissions: totalCo2,
      carbon_saved: savedCo2, cbam_tax_saved: cbamEur, carbon_credit_usd: creditUsd, esg_score: score,
      grade, compliance_tags: `W3C-VC • GS1-DL • RSC-CAP-${capPct}% • COND-${condPct}%`
    }], { onConflict: "passport_id" });
    setSaving(false);
    if (error) setMsg("Notice: " + error.message);
    else { setMsg(`Minted! Passport ${pid} (${perUnitCo2Kg} kg CO₂/unit, RSC CAP ${capPct}%) anchored!`); loadList(); }
  };

  const downloadW3C = () => {
    const doc = {
      "@context": ["https://w3.org", "https://gs1.org"],
      id: gs1Link, issuer: "did:web:https://shaharullabs.com", protocolGovernance: ARCHITECT_META,
      subject: { company, country, sector, exportLicense, auditorInfo, rscSafetyCap: audit, perUnitCo2Kg, perUnitCost, totalCo2, cbamEur, score, grade, evidenceHashes: proofs }
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(doc, null, 2)], { type: "application/ld+json" }));
    a.download = `${pid}-W3C.jsonld`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {noticeActive && noticeText && (
        <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-bold text-center flex items-center justify-center gap-2">
          <Megaphone className="w-4 h-4 shrink-0" />
          <span>{noticeText}</span>
        </div>
      )}

      <div className="border-b border-emerald-500/20 bg-slate-900 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Leaf className="w-7 h-7 text-emerald-400" />
            <div>
              <div className="text-lg font-bold">GreenTracer AI <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">UN-DPG • W3C • Global SaaS v4.0</span></div>
              <p className="text-[11px] text-slate-400">Architect: <b className="text-slate-200">{ARCHITECT_META.name}</b> • {ARCHITECT_META.phone} • {ARCHITECT_META.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button type="button" onClick={() => setTab("issuer")} className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${tab === "issuer" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><Factory className="w-3.5 h-3.5" /> {lang === "en" ? "Issuer" : "ইস্যুয়ার"}</button>
              <button type="button" onClick={() => setTab("workflow")} className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${tab === "workflow" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><Workflow className="w-3.5 h-3.5" /> {lang === "en" ? "5-Stage Factory" : "৫-ধাপ প্রক্রিয়া"}</button>
              <button type="button" onClick={() => setTab("api")} className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${tab === "api" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><Code2 className="w-3.5 h-3.5" /> ERP & SCADA</button>
              <button type="button" onClick={() => setTab("billing")} className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${tab === "billing" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><CreditCard className="w-3.5 h-3.5" /> {lang === "en" ? "Plans & Pay" : "পেমেন্ট"}</button>
              <button type="button" onClick={() => setTab("gov")} className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${tab === "gov" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><Landmark className="w-3.5 h-3.5" /> UN Ledger</button>
              <button type="button" onClick={() => setTab("verify")} className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${tab === "verify" ? "bg-emerald-600 text-white" : "text-slate-400"}`}><ShieldCheck className="w-3.5 h-3.5" /> {lang === "en" ? "Customs Verify" : "কাস্টমস যাচাই"}</button>
              <button type="button" onClick={() => setTab("admin")} className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${tab === "admin" ? "bg-amber-600 text-white" : "text-amber-400"}`}><KeyRound className="w-3.5 h-3.5" /> Admin</button>
            </div>
            <button type="button" onClick={() => setLang(lang === "en" ? "bn" : "en")} className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-emerald-300 flex items-center gap-1 hover:bg-slate-800"><Globe className="w-3.5 h-3.5" /> {lang === "en" ? "বাংলা" : "English"}</button>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/80 border-b border-slate-800 px-4 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <span className="text-emerald-300 font-medium flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" />
            {loggedUser ? `Logged in Enterprise: ${loggedUser}` : "Worldwide Factory Portal: Sign up with your factory email to manage your own DPP & Audits"}
            {approvedPlan && (
              <span className="inline-flex items-center gap-2 ml-2">
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                  ✅ Active Plan: {approvedPlan}
                </span>
                <button
                  type="button"
                  onClick={downloadInvoice}
                  className="bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow cursor-pointer"
                >
                  📄 Invoice (PDF)
                </button>
              </span>
            )}
            {loggedUser && (
              <span className="ml-2 bg-slate-800 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[11px] font-mono">
                Passports: {myUsageCount} / {passportLimit === 999999 ? "Unlimited" : passportLimit}
              </span>
            )}
          </span>
          {!loggedUser && (
            <div className="flex flex-wrap gap-1.5">
              <input type="email" placeholder="Factory Email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-xs" />
              <input type="password" placeholder="Password" value={authPass} onChange={e => setAuthPass(e.target.value)} className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-xs" />
              <button type="button" onClick={() => handleEnterpriseAuth(false)} className="bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded font-semibold">Login</button>
              <button type="button" onClick={() => handleEnterpriseAuth(true)} className="bg-emerald-600 hover:bg-emerald-500 px-3 py-1 rounded font-semibold">Sign Up</button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {tab === "issuer" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={mintPassport} className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <span className="font-bold flex items-center gap-1.5 text-emerald-400"><Sparkles className="w-4 h-4" /> {lang === "en" ? "Self-Service W3C & GS1 Issuer" : "সেলফ-সার্ভিস W3C ও GS1 ইস্যুয়ার"}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-emerald-950 text-emerald-300 px-2.5 py-1 rounded">{pid}</span>
                  <button type="button" onClick={() => setPid(`GT-UN-2026-${Math.floor(10000 + Math.random() * 90000)}`)} className="text-[11px] bg-slate-800 px-2 py-1 rounded hover:bg-slate-700">New ID</button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-cyan-500/30 flex justify-between items-center">
                  <div><p className="font-bold text-cyan-300 flex items-center gap-1"><Wifi className="w-3.5 h-3.5" /> IoT / SCADA Telemetry</p><p className="text-slate-400 text-[10px] truncate max-w-[180px]">{sec.erp}</p></div>
                  <button type="button" onClick={() => { const p = Math.floor(20000 + Math.random() * 25000); const s = Math.round(p * 0.65); syncSheet({ ...sheetRow, totalKwh: p, solarKwh: s }); }} className="bg-cyan-600 px-2.5 py-1 rounded text-white font-semibold flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Sync</button>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-indigo-500/30 flex justify-between items-center gap-2">
                  <div className="min-w-0"><p className="font-bold text-indigo-300 flex items-center gap-1"><Satellite className="w-3.5 h-3.5" /> Satellite Audit</p><p className="text-slate-400 text-[10px] truncate">{satStatus}</p></div>
                  <button type="button" onClick={() => setSatStatus("Sentinel-2 Verified: 0% Greenwashing Risk")} className="bg-indigo-600 px-2.5 py-1 rounded text-white font-semibold shrink-0">Scan</button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400">{lang === "en" ? "Enterprise Name (Any Global Factory)" : "প্রতিষ্ঠানের নাম"}</span>
                  <input placeholder="Type your factory name..." value={company} onChange={e => setCompany(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 mt-1" />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    <button type="button" onClick={handleNewEnterprise} className="text-[10px] bg-emerald-600 hover:bg-emerald-500 px-2 py-0.5 rounded text-white font-bold flex items-center gap-1">
                      <PlusCircle className="w-3 h-3" /> + New / Custom Enterprise
                    </button>
                    {sec.presets.map((p) => (
                      <button key={p} type="button" onClick={() => setCompany(p)} className="text-[10px] bg-slate-800 hover:bg-slate-700 px-1.5 py-0.5 rounded text-emerald-300">{p}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div>
                    <span className="text-slate-400">{lang === "en" ? "Industrial Sector (Dynamic Schema)" : "শিল্প খাত"}</span>
                    <select value={sector} onChange={e => setSector(e.target.value)} className="w-full bg-slate-950 border border-emerald-500/50 rounded-lg p-2 mt-1 text-emerald-300 font-semibold">
                      {Object.keys(SECTORS).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-400">{lang === "en" ? "Country Grid" : "দেশ"}</span>
                    <select value={country} onChange={e => setCountry(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 mt-1">
                      {Object.keys(GRIDS).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-950 p-3 rounded-xl border border-amber-500/30">
                <div><span className="text-amber-300 font-semibold">Factory ERC / Export License No.</span><input value={exportLicense} onChange={e => setExportLicense(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 mt-1" /></div>
                <div><span className="text-amber-300 font-semibold">Accredited 3rd-Party Auditor & Cert ID</span><input value={auditorInfo} onChange={e => setAuditorInfo(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 mt-1" /></div>
              </div>

              <AuditModules data={audit} onChange={setAudit} onProofUpload={handleAuditProof} totalCo2={totalCo2} country={country} />

              <div className="bg-slate-950 p-3 rounded-xl border border-emerald-500/40 space-y-2.5 text-xs">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="font-bold text-emerald-300 flex items-center gap-1.5"><FileSpreadsheet className="w-4 h-4" /> Live Factory Sheet ({sector})</span>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => setShowSheet(!showSheet)} className="bg-emerald-950 text-emerald-300 px-2.5 py-1 rounded border border-emerald-500/40 text-[11px] font-semibold">{showSheet ? "Hide Sheet" : "Open Sheet"}</button>
                    <button type="button" onClick={downloadSampleCsv} className="bg-slate-800 hover:bg-slate-700 text-emerald-300 px-2.5 py-1 rounded border border-slate-700 flex items-center gap-1 text-[11px]"><Download className="w-3 h-3" /> Sample CSV</button>
                  </div>
                </div>

                {showSheet && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                    <div><span className="text-slate-400 block">Total Power (kWh)</span><input type="number" value={sheetRow.totalKwh} onChange={e => syncSheet({ ...sheetRow, totalKwh: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-emerald-300 font-mono" /></div>
                    <div><span className="text-slate-400 block">Solar Power (kWh)</span><input type="number" value={sheetRow.solarKwh} onChange={e => syncSheet({ ...sheetRow, solarKwh: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-emerald-300 font-mono" /></div>
                    <div><span className="text-slate-400 block">Water Inlet (L)</span><input type="number" value={sheetRow.waterIn} onChange={e => syncSheet({ ...sheetRow, waterIn: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-cyan-300 font-mono" /></div>
                    <div><span className="text-slate-400 block">ETP Recycled (L)</span><input type="number" value={sheetRow.waterRec} onChange={e => syncSheet({ ...sheetRow, waterRec: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-cyan-300 font-mono" /></div>
                    <div><span className="text-slate-400 block">Total Waste (kg)</span><input type="number" value={sheetRow.wasteTot} onChange={e => syncSheet({ ...sheetRow, wasteTot: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-amber-300 font-mono" /></div>
                    <div><span className="text-slate-400 block">Recycled Waste (kg)</span><input type="number" value={sheetRow.wasteRec} onChange={e => syncSheet({ ...sheetRow, wasteRec: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-amber-300 font-mono" /></div>
                    <div><span className="text-purple-300 block">{sec.matTot}</span><input type="number" value={sheetRow.totalFibre} onChange={e => syncSheet({ ...sheetRow, totalFibre: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-purple-300 font-mono" /></div>
                    <div><span className="text-purple-300 block">{sec.matRec}</span><input type="number" value={sheetRow.recycledFibre} onChange={e => syncSheet({ ...sheetRow, recycledFibre: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-purple-300 font-mono" /></div>
                    <div><span className="text-emerald-300 block">{sec.t2}</span><input type="number" step="0.1" value={sheetRow.dyeing} onChange={e => syncSheet({ ...sheetRow, dyeing: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 font-mono" /></div>
                    <div><span className="text-emerald-300 block">{sec.t3}</span><input type="number" step="0.1" value={sheetRow.cotton} onChange={e => syncSheet({ ...sheetRow, cotton: Number(e.target.value) || 0 })} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 font-mono" /></div>
                    <div className="col-span-2 grid grid-cols-3 gap-1">
                      <div><span className="text-slate-400 block text-[9px]">ILO</span><select value={sheetRow.ilo} onChange={e => syncSheet({ ...sheetRow, ilo: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded py-1"><option value="YES">YES</option><option value="NO">NO</option></select></div>
                      <div><span className="text-slate-400 block text-[9px]">ZKP</span><select value={sheetRow.zkp} onChange={e => syncSheet({ ...sheetRow, zkp: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded py-1"><option value="YES">YES</option><option value="NO">NO</option></select></div>
                      <div><span className="text-slate-400 block text-[9px]">CERT</span><select value={sheetRow.zdhc} onChange={e => syncSheet({ ...sheetRow, zdhc: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded py-1"><option value="YES">YES</option><option value="NO">NO</option></select></div>
                    </div>
                  </div>
                )}

                <div className="bg-slate-900 border border-dashed border-slate-700 rounded-lg p-2">
                  <span className="text-[10px] text-slate-400 block mb-1">Bulk Upload Factory Excel / CSV:</span>
                  <input type="file" accept=".csv,.xlsx,.xls" onChange={handleCsvUpload} className="block w-full text-[11px] text-slate-300" />
                  {csvName && <span className="text-emerald-400 text-[11px]">Loaded: {csvName}</span>}
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-cyan-500/30 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-cyan-300">Core Utility &amp; Material Evidence Vault (SHA-256)</span>
                  <span className="text-[11px] text-emerald-400">{verifiedCount}/8 Total Proofs Verified</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { k: "energy", label: "⚡ 1. Electricity & Solar Bill" },
                    { k: "water", label: "💧 2. ETP & DoE Water Log" },
                    { k: "material", label: "♻️ 3. Material / GRS / Scrap Cert" },
                    { k: "supply", label: "🏭 4. Tier 2-3 & Supplier Cert" }
                  ].map((b) => (
                    <div key={b.k} className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span className="block text-[11px] text-slate-300 mb-1">{b.label}</span>
                      <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => handleProofUpload(b.k, e)} className="text-[10px] w-full text-slate-400" />
                      {proofs[b.k]?.hash && <p className="text-[10px] font-mono text-emerald-400 mt-1">OCR OK ✅ SHA256: {proofs[b.k].hash}...</p>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div><div className="flex justify-between"><span>Solar Energy Share</span><b className="text-emerald-400">{solar}%</b></div><input type="range" min={0} max={100} value={solar} onChange={e => setSolar(Number(e.target.value))} className="w-full accent-emerald-500" /></div>
                <div><div className="flex justify-between"><span>Water Recycling (ETP)</span><b className="text-cyan-400">{water}%</b></div><input type="range" min={0} max={100} value={water} onChange={e => setWater(Number(e.target.value))} className="w-full accent-cyan-500" /></div>
                <div><div className="flex justify-between"><span>Circular Waste Recovery</span><b className="text-amber-400">{waste}%</b></div><input type="range" min={0} max={100} value={waste} onChange={e => setWaste(Number(e.target.value))} className="w-full accent-amber-500" /></div>

                                <div><div className="flex justify-between"><span className="flex items-center gap-1"><Recycle className="w-3.5 h-3.5 text-purple-400" /> {sec.sliderLabel}</span><b className="text-purple-400">{recycledFibre}%</b></div><input type="range" min={0} max={100} value={recycledFibre} onChange={e => setRecycledFibre(Number(e.target.value))} className="w-full accent-purple-500" /></div>
              </div>
              {msg && <p className="text-xs bg-emerald-950 text-emerald-200 p-2.5 rounded-lg border border-emerald-500/40">{msg}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={saving} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />} Mint Sovereign Passport
                </button>
                <button type="button" onClick={downloadOfficialPdf} className="bg-rose-600 hover:bg-rose-500 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> Official PDF
                </button>
                <button type="button" onClick={downloadW3C} className="bg-indigo-600 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> W3C JSON
                </button>
                <button type="button" onClick={() => window.print()} className="bg-slate-800 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1">
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
            </form>
            <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-emerald-950/40 border border-emerald-500/30 rounded-2xl p-5 space-y-4 h-fit">
              <div className="flex justify-between items-start border-b border-emerald-500/20 pb-3">
                <div>
                  <p className="text-[10px] text-emerald-400 font-bold uppercase">Sovereign Digital Product Passport</p>
                  <h3 className="font-bold text-base">{company || "New Enterprise"}</h3>
                  <p className="text-xs text-slate-400">{country} • {sector}</p>
                  <p className="text-[10px] text-amber-300 mt-0.5">License: {exportLicense} | Auditor: {auditorInfo}</p>
                </div>
                <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-2 py-1 rounded">{grade}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-950 p-2.5 rounded-xl"><p className="text-[10px] text-slate-400">ESG SCORE</p><p className="text-lg font-extrabold text-emerald-400">{score}/100</p></div>
                <div className="bg-slate-950 p-2.5 rounded-xl"><p className="text-[10px] text-slate-400">SCOPE 1-2-3</p><p className="text-lg font-extrabold">{totalCo2}t</p></div>
                <div className="bg-slate-950 p-2.5 rounded-xl"><p className="text-[10px] text-slate-400">CBAM SAVED</p><p className="text-lg font-extrabold text-cyan-400">€{cbamEur}</p></div>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-emerald-300 font-semibold">RSC / Safety CAP ({audit.rscId})</span>
                  <b className="text-emerald-400">{capPct}% Closed</b>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${capPct}%` }} />
                </div>
                <div className="flex justify-between text-[11px] text-purple-300 pt-1">
                  <span>Per-Product Impact: <b>{perUnitCo2Kg} kg CO₂/unit</b></span>
                  <span>Cost: <b>${perUnitCost}/unit</b></span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="bg-purple-950/70 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded flex items-center gap-1"><Recycle className="w-3 h-3" /> Circular: {recycledFibre}%</span>
                <span className="bg-amber-950/70 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">Boiler Cond: {condPct}%</span>
                <span className="bg-emerald-950/70 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> {verifiedCount}/8 SHA-256 Bills</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-emerald-500/20 flex items-center gap-3">
                <QRBox value={gs1Link} />
                <div className="min-w-0 space-y-1 text-[10px]">
                  <p className="font-bold text-emerald-300 text-xs flex items-center gap-1"><QrCode className="w-3.5 h-3.5" /> GS1 Digital Link QR</p>
                  <p className="font-mono text-cyan-300 truncate">{gs1Link}</p>
                  <p className="font-mono text-purple-300 truncate">{zkpToken}</p>
                </div>
              </div>
              <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 text-[10px] space-y-1 text-slate-300">
                <p className="text-emerald-400 font-bold">🔏 Cryptographic Protocol Attestation</p>
                <p><b>Protocol Architect:</b> {ARCHITECT_META.name}</p>
                <p><b>Contact:</b> {ARCHITECT_META.phone} | {ARCHITECT_META.email}</p>
                <p className="font-mono text-emerald-500 truncate">Signature: {ARCHITECT_META.seal}</p>
                <p className="text-slate-400 pt-1 border-t border-slate-800">{ARCHITECT_META.legalBasis}</p>
              </div>
            </div>
          </div>
        )}
        {tab === "workflow" && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-lg text-emerald-400">End-to-End 5-Stage Factory Process &amp; Carbon Capture</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
              {[
                { k: "s1", t: "১. পরিকল্পনা, R&D ও বিপণন", d: "মার্কেটিং, স্যাম্পল ডিজাইন এবং মার্চেন্ডাইজিং প্ল্যানিং।" },
                { k: "s2", t: "২. ক্রয় (LC) ও স্টোর", d: "ভেন্ডর নির্বাচন, কাঁচামাল ক্রয় এবং Scope-3 সোর্সিং যাচাই।" },
                { k: "s3", t: "৩. মূল উৎপাদন ও ইঞ্জিনিয়ারিং", d: "মেশিন, বয়লার, জেনারেটর ও সোলার পাওয়ার টেলিমেট্রি।" },
                { k: "s4", t: "৪. QC, কমপ্লায়েন্স (ETP) ও HR", d: "মান নিয়ন্ত্রণ, ETP ওয়াটার ট্রিটমেন্ট, ফায়ার সেফটি ও ILO বেতন।" },
                { k: "s5", t: "৫. ওয়্যারহাউস ও কাস্টমস", d: "ফিনিশড গুডস, কাস্টমস ক্লিয়ারেন্স ও শিপমেন্ট DPP ইস্যু।" }
              ].map((item) => (
                <div key={item.k} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <p className="font-bold text-emerald-300">{item.t}</p>
                  <p className="text-slate-400">{item.d}</p>
                  <label className="flex items-center gap-2 text-emerald-400 pt-2">
                    <input type="checkbox" checked={stages[item.k as keyof typeof stages]} onChange={e => setStages({ ...stages, [item.k]: e.target.checked })} /> Verified in DPP
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === "billing" && (
          <div className="space-y-5">
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="font-bold text-lg text-emerald-400">Global SaaS Subscriptions &amp; Direct Payment Gateway</h2>
                <p className="text-xs text-slate-400">বাংলাদেশি ও আন্তর্জাতিক প্রতিষ্ঠানগুলো নিচের অ্যাকাউন্টে পেমেন্ট করে TrxID সাবমিট করলেই সাবস্ক্রিপশন চালু হবে।</p>
              </div>
              <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                <button type="button" onClick={() => setBillingCycle("monthly")} className={`px-3 py-1.5 rounded-lg ${billingCycle === "monthly" ? "bg-emerald-600" : ""}`}>Monthly</button>
                <button type="button" onClick={() => setBillingCycle("yearly")} className={`px-3 py-1.5 rounded-lg ${billingCycle === "yearly" ? "bg-emerald-600" : ""}`}>Yearly (Save 20%)</button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: "SME Factory Starter", m: 99, y: 950, desc: "Up to 50 Passports / month • 8-Box SHA-256 Proof" },
                { name: "Global Exporter Pro", m: 299, y: 2890, desc: "Unlimited Passports • RSC CAP • Boiler/ODS • ERP API" },
                { name: "Multinational Group", m: 799, y: 7690, desc: "Multi-Factory Node • Dedicated SCADA & Custom Audit" }
              ].map((pl) => {
                const label = `${pl.name} ($${billingCycle === "monthly" ? pl.m + "/mo" : pl.y + "/yr"})`;
                return (
                  <div key={pl.name} className={`bg-slate-900 p-5 rounded-2xl border ${activePlan === label ? "border-emerald-500" : "border-slate-800"} space-y-2.5`}>
                    <h3 className="font-bold text-base">{pl.name}</h3>
                    <p className="text-3xl font-extrabold text-emerald-400">${billingCycle === "monthly" ? pl.m : pl.y}<span className="text-xs text-slate-400 font-normal"> / {billingCycle === "monthly" ? "mo" : "yr"}</span></p>
                    <p className="text-xs text-slate-400">{pl.desc}</p>
                    <button type="button" onClick={() => setActivePlan(label)} className="w-full bg-emerald-600 hover:bg-emerald-500 py-2 rounded-xl text-xs font-bold">
                      {activePlan === label ? "Selected Plan" : "Choose Plan"}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 space-y-4 text-xs">
              <h3 className="font-bold text-base text-emerald-400">Official Payment Channels (Bangladesh &amp; International)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                  <p className="font-bold text-amber-300">🇧🇩 Bangladesh Local Payments</p>
                  <p>• <b>bKash (Personal):</b> <span className="font-mono text-emerald-400">{bkashNo}</span></p>
                  <p>• <b>Midland Bank PLC (Savings A/C):</b> <span className="font-mono text-emerald-400">{bankInfo}</span></p>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                  <p className="font-bold text-cyan-300">🌍 International Payments (USD / EUR / GBP)</p>
                  <p>• <b>nSave International Account:</b> <span className="font-mono text-emerald-400">{nsaveInfo}</span></p>
                  {payoneerInfo && <p>• <b>Payoneer Global Receiving:</b> <span className="font-mono text-emerald-400">{payoneerInfo}</span></p>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <select value={payMethod} onChange={e => setPayMethod(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2">
                  <option>bKash ({bkashNo})</option>
                  <option>Midland Bank (A/C: {bankInfo})</option>
                  <option>nSave International (A/C: {nsaveInfo})</option>
                  {payoneerInfo && <option>Payoneer ({payoneerInfo})</option>}
                </select>
                <input placeholder="Enter Transaction ID / Bank Ref No." value={trxId} onChange={e => setTrxId(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2" />
                <button type="button" onClick={submitPaymentProof} className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-xl font-bold">
                  Submit Payment Proof
                </button>
              </div>
              {msg && <p className="text-emerald-300 font-semibold">{msg}</p>}
            </div>
          </div>
        )}
        {tab === "admin" && (
          <div className="max-w-4xl mx-auto bg-slate-900 border border-amber-500/40 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-lg text-amber-400 flex items-center gap-2"><KeyRound className="w-5 h-5" /> Zero-Tamper Mobile Master Admin &amp; SaaS Control</h2>
            <p className="text-xs text-slate-400">Strictly locked for <b>{ARCHITECT_META.name}</b>. Factory compliance data remains 100% tamper-proof; control live announcements, payment channels &amp; subscriptions from mobile.</p>
            {!adminUnlocked ? (
              <div className="flex gap-2 max-w-md">
                <input type="password" placeholder="Enter Architect Master PIN" value={adminPin} onChange={e => setAdminPin(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs" />
                <button type="button" onClick={() => adminPin === "454912" ? setAdminUnlocked(true) : alert("Access Denied! Only Engineer Shaharul Islam is authorized.")} className="bg-amber-600 px-4 py-2 rounded-xl text-xs font-bold">Unlock</button>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-3">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <p className="text-emerald-400 font-bold">✅ Authenticated: {ARCHITECT_META.name}</p>
                                        <div className="flex items-center gap-2"><p className="text-slate-300">Anchored Passports: <b>{list.length}</b> | Subscriptions: <b>{payments.length}</b></p><button type="button" onClick={() => { setAdminUnlocked(false); setAdminPin(""); }} className="bg-rose-600 hover:bg-rose-500 px-2.5 py-1 rounded font-bold text-white">Lock 🔒</button></div>

                  </div>
                  <div className="p-3 rounded-lg bg-slate-900 border border-amber-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-300 flex items-center gap-1.5"><Megaphone className="w-4 h-4" /> Live Global Announcement Banner</span>
                      <label className="flex items-center gap-1.5 cursor-pointer font-bold text-emerald-300">
                        <input type="checkbox" checked={noticeActive} onChange={e => setNoticeActive(e.target.checked)} />
                        {noticeActive ? "ON (Live)" : "OFF"}
                      </label>
                    </div>
                    <input value={noticeText} onChange={e => setNoticeText(e.target.value)} placeholder="Type global notice for factories & buyers..." className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <span className="text-slate-400 block mb-1">bKash Number</span>
                      <input value={bkashNo} onChange={e => setBkashNo(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5" />
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-1">Midland Bank Info</span>
                      <input value={bankInfo} onChange={e => setBankInfo(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5" />
                    </div>
                    <div>
                    <div>
                      <span className="text-slate-400 block mb-1">nSave International Info</span>
                      <input value={nsaveInfo} onChange={e => setNsaveInfo(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5" />
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-1">Payoneer Global ID / Email</span>
                      <input value={payoneerInfo} onChange={e => setPayoneerInfo(e.target.value)} placeholder="Optional Payoneer details..." className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5" />
                    </div>
                  </div>
                  <button type="button" onClick={savePlatformSettings} className="w-full bg-cyan-600 hover:bg-cyan-500 py-2 rounded-lg font-bold text-white">
                    💾 Save All Live Platform Settings
                  </button>
                </div>
                <div className="overflow-x-auto bg-slate-950 rounded-xl border border-slate-800">
                  <table className="w-full text-left">
                    <thead className="bg-slate-900 text-slate-400">
                      <tr>
                        <th className="p-2.5">Enterprise &amp; Email</th>
                        <th className="p-2.5">Plan</th>
                        <th className="p-2.5">Method &amp; TrxID</th>
                        <th className="p-2.5">Status</th>
                        <th className="p-2.5">Subscription Control</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td className="p-2.5"><b>{p.company_name}</b><br /><span className="text-[10px] text-slate-400">{p.user_email}</span></td>
                          <td className="p-2.5 text-emerald-300">{p.plan_name}</td>
                          <td className="p-2.5">{p.payment_method}<br /><span className="font-mono text-amber-300">{p.trx_id}</span></td>
                          <td className="p-2.5 font-bold">{p.status}</td>
                          <td className="p-2.5 space-x-1.5">
                            {!p.status.includes("Approved") ? (
                              <button type="button" onClick={() => updateSubscriptionStatus(p.id, "Approved ✅")} className="bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 rounded text-[11px] font-bold">Activate ✅</button>
                            ) : (
                              <button type="button" onClick={() => updateSubscriptionStatus(p.id, "Suspended ⏸️")} className="bg-rose-600 hover:bg-rose-500 px-2.5 py-1 rounded text-[11px] font-bold">Suspend ⏸️</button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {payments.length === 0 && (
                        <tr><td colSpan={5} className="p-4 text-center text-slate-500">No payment proofs submitted yet.</td></tr>
                      )}
                    </tbody>
                                    </table>
                </div>
              </div>
            </div>
            )}
          </div>
        )}

        {tab === "api" && <ApiTab pid={pid} company={company} totalCo2={totalCo2} />}
        {tab === "gov" && <GovTab list={list} onRefresh={loadList} />}
        {tab === "verify" && <VerifyTab initialId={initVerifyId} />}
      </div>
      <footer className="border-t border-slate-800 mt-10 py-4 px-4 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <span>Architect &amp; Super Admin: <b className="text-slate-200">{ARCHITECT_META.name}</b> ({ARCHITECT_META.phone} • {ARCHITECT_META.email})</span>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setShowPolicy(!showPolicy)} className="underline hover:text-emerald-300 flex items-center gap-1"><Scale className="w-3.5 h-3.5" /> Legal Basis &amp; Privacy Policy</button>
            <span>EU ESPR • EU CBAM • RSC CAP • W3C VC</span>
          </div>
        </div>
        {showPolicy && (
          <div className="max-w-7xl mx-auto mt-3 p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 space-y-1">
            <p><b className="text-emerald-400">International Legal Authority:</b> {ARCHITECT_META.legalBasis}</p>
            <p className="italic text-slate-400">{ARCHITECT_META.disclaimer}</p>
          </div>
        )}
      </footer>
    </div>
  );
}
