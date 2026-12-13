"use client";
import { useState } from "react";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
const inr2 = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
type R = { cost: number; grainCost: number; bagCost: number; labourCost: number; transportCost: number; unloadingCost: number; handlingCost: number; totalCost: number; acceptedQtl: number; costPerAcceptedQtl: number; rejectionPct: number };

export default function Comparison() {
  const [f, setF] = useState({
    dPrice: 2300, dQty: 600, dAccepted: 582, dBags: 18, dLabour: 28, dTransport: 13200, dUnload: 6, dHandling: 0,
    mPrice: 2380, mQty: 600, mAccepted: 582, mHandling: 3000, mTransport: 13200,
    bagsIncluded: true, loadingIncluded: true, unloadingIncluded: false, transportIncluded: true,
    cBags: 18, cLabour: 28, cUnload: 6,
  });
  const [res, setRes] = useState<{ direct: R; mediator: R; verdict: { cheaper: string; savingPerQtl: number; savingTotalOnDirectQty: number } } | null>(null);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : Number(e.target.value) });

  async function run() {
    setErr("");
    const r = await fetch("/api/comparison", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      direct: { pricePerQtl: f.dPrice, quantityQtl: f.dQty, acceptedQtl: f.dAccepted, bagsPerQtl: f.dBags, labourPerQtl: f.dLabour, transportTotal: f.dTransport, unloadingPerQtl: f.dUnload, handlingTotal: f.dHandling },
      mediator: { pricePerQtl: f.mPrice, quantityQtl: f.mQty, acceptedQtl: f.mAccepted, handlingTotal: f.mHandling, transportTotal: f.mTransport, bagsIncluded: f.bagsIncluded, loadingIncluded: f.loadingIncluded, unloadingIncluded: f.unloadingIncluded, transportIncluded: f.transportIncluded },
      corp: { bagsPerQtl: f.cBags, labourPerQtl: f.cLabour, unloadingPerQtl: f.cUnload },
    }) });
    const j = await r.json();
    if (r.ok) setRes(j); else setErr(j.error ?? "Check the inputs");
  }
  const N = ({ k, label }: { k: keyof typeof f; label: string }) => <div><label className="label">{label}</label><input className="input" type="number" value={Number(f[k])} onChange={set(k)} /></div>;
  const C = ({ k, label }: { k: keyof typeof f; label: string }) => <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(f[k])} onChange={set(k)} />{label}</label>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Direct vs mediator cost</h1>
      <p className="max-w-prose text-sm opacity-80">Both models are costed to the same point: grain accepted at the receiving facility. Anything the mediator includes in their price is not added again. Figures below are editable demo defaults.</p>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel grid grid-cols-2 gap-3"><h2 className="col-span-2 font-medium">Direct from farmers</h2>
          <N k="dPrice" label="Price / qtl (₹)" /><N k="dQty" label="Collected (qtl)" /><N k="dAccepted" label="Accepted (qtl)" /><N k="dBags" label="Bags / qtl (₹)" />
          <N k="dLabour" label="Labour / qtl (₹)" /><N k="dTransport" label="Transport total (₹)" /><N k="dUnload" label="Unloading / qtl (₹)" /><N k="dHandling" label="Other overhead (₹)" /></div>
        <div className="panel grid grid-cols-2 gap-3"><h2 className="col-span-2 font-medium">Through mediator</h2>
          <N k="mPrice" label="Price / qtl (₹)" /><N k="mQty" label="Offered (qtl)" /><N k="mAccepted" label="Accepted (qtl)" /><N k="mHandling" label="Handling charges (₹)" />
          <div className="col-span-2 grid gap-1"><C k="bagsIncluded" label="Bags included" /><C k="loadingIncluded" label="Loading included" /><C k="unloadingIncluded" label="Unloading included" /><C k="transportIncluded" label="Transport included" /></div>
          <N k="mTransport" label="Transport if not included (₹)" /></div>
        <div className="panel grid grid-cols-2 gap-3"><h2 className="col-span-2 font-medium">Your own cost rates (if not included)</h2>
          <N k="cBags" label="Bags / qtl (₹)" /><N k="cLabour" label="Labour / qtl (₹)" /><N k="cUnload" label="Unloading / qtl (₹)" />
          <div className="col-span-2"><button className="btn" onClick={run}>Compare</button></div>{err && <p className="err col-span-2">{err}</p>}</div>
      </div>
      {res && (
        <div className="panel">
          <p className="mb-3 text-lg font-semibold">{res.verdict.cheaper === "EQUAL" ? "Both models cost the same per accepted quintal." : `${res.verdict.cheaper === "DIRECT" ? "Direct procurement" : "Mediator procurement"} is cheaper by ${inr2(res.verdict.savingPerQtl)} per accepted quintal (${inr(res.verdict.savingTotalOnDirectQty)} on ${res.direct.acceptedQtl} qtl).`}</p>
          <table className="w-full text-sm"><thead className="bg-field-100 text-left"><tr><th className="p-2">Item</th><th className="p-2">Direct</th><th className="p-2">Mediator</th></tr></thead><tbody>
            {([["Grain", "grainCost"], ["Bags", "bagCost"], ["Labour", "labourCost"], ["Transport", "transportCost"], ["Unloading", "unloadingCost"], ["Handling / overhead", "handlingCost"], ["Total cost", "totalCost"]] as const).map(([l, k]) => <tr key={k} className="border-t border-field-100"><td className="p-2">{l}</td><td className="p-2">{inr(res.direct[k])}</td><td className="p-2">{inr(res.mediator[k])}</td></tr>)}
            <tr className="border-t border-field-100"><td className="p-2">Rejection</td><td className="p-2">{res.direct.rejectionPct.toFixed(1)}%</td><td className="p-2">{res.mediator.rejectionPct.toFixed(1)}%</td></tr>
            <tr className="border-t border-field-200 font-semibold"><td className="p-2">Cost per accepted qtl</td><td className="p-2">{inr2(res.direct.costPerAcceptedQtl)}</td><td className="p-2">{inr2(res.mediator.costPerAcceptedQtl)}</td></tr></tbody></table>
        </div>
      )}
    </div>
  );
}
