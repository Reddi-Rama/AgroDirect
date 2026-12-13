"use client";
import { useCallback, useEffect, useState } from "react";
import { Resolver, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { farmerSchema, FarmerInput } from "@/lib/schemas";

type Farmer = { id: string; code: string; fullName: string; mobile: string; crop: string; estQuantityQtl: number; landAcres: number; status: string; village: { name: string }; hasBankRef: boolean };
type Village = { id: string; name: string };

export default function Farmers() {
  const [rows, setRows] = useState<Farmer[]>([]); const [villages, setVillages] = useState<Village[]>([]);
  const [q, setQ] = useState(""); const [villageId, setVillageId] = useState(""); const [crop, setCrop] = useState("");
  const [open, setOpen] = useState(false); const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const p = new URLSearchParams({ q, villageId, crop });
    const r = await fetch("/api/farmers?" + p);
    setRows(r.ok ? await r.json() : []);
  }, [q, villageId, crop]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { fetch("/api/villages").then((r) => r.ok ? r.json() : []).then(setVillages); }, []);

  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<FarmerInput>({ resolver: zodResolver(farmerSchema) as unknown as Resolver<FarmerInput> });
  async function onSubmit(v: FarmerInput) {
    const r = await fetch("/api/farmers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    const j = await r.json();
    if (!r.ok) { setError("root", { message: j.error }); return; }
    setMsg(`Registered farmer ${j.code}`); reset(); setOpen(false); load();
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Farmers</h1>
        <button className="btn" onClick={() => setOpen(!open)}><UserPlus className="h-4 w-4" />Register farmer</button></header>
      {msg && <p role="status" className="rounded bg-field-100 p-2 text-sm">{msg}</p>}
      {open && (
        <form onSubmit={handleSubmit(onSubmit)} className="panel grid gap-3 md:grid-cols-3">
          <div><label className="label">Full name</label><input className="input" {...register("fullName")} /><p className="err">{errors.fullName?.message}</p></div>
          <div><label className="label">Mobile</label><input className="input" inputMode="numeric" {...register("mobile")} /><p className="err">{errors.mobile?.message}</p></div>
          <div><label className="label">Village</label><select className="input" {...register("villageId")}><option value="">Select…</option>{villages.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select><p className="err">{errors.villageId?.message}</p></div>
          <div><label className="label">Crop</label><select className="input" {...register("crop")}><option value="PADDY">Paddy</option><option value="WHEAT">Wheat</option></select></div>
          <div><label className="label">Land (acres)</label><input className="input" type="number" step="0.1" {...register("landAcres")} /><p className="err">{errors.landAcres?.message}</p></div>
          <div><label className="label">Estimated harvest (quintals)</label><input className="input" type="number" {...register("estQuantityQtl")} /><p className="err">{errors.estQuantityQtl?.message}</p></div>
          <div><label className="label">Harvest ready on</label><input className="input" type="date" {...register("harvestReadyDate")} /></div>
          <div><label className="label">Preferred collection point</label><input className="input" {...register("collectionPoint")} /></div>
          <div><label className="label">Bank / payment reference (stored encrypted)</label><input className="input" {...register("bankRef")} /></div>
          <label className="col-span-full flex items-center gap-2 text-sm"><input type="checkbox" {...register("consent")} />The farmer has agreed to the use of their data for procurement, collection and payment.</label>
          <p className="err col-span-full">{errors.consent?.message}{errors.root?.message}</p>
          <div className="col-span-full"><button className="btn" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save farmer"}</button></div>
        </form>
      )}
      <div className="flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search name or ID" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-[12rem]" value={villageId} onChange={(e) => setVillageId(e.target.value)}><option value="">All villages</option>{villages.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select>
        <select className="input max-w-[10rem]" value={crop} onChange={(e) => setCrop(e.target.value)}><option value="">All crops</option><option value="PADDY">Paddy</option><option value="WHEAT">Wheat</option></select>
      </div>
      <div className="panel overflow-x-auto p-0">
        <table className="w-full text-sm"><thead className="bg-field-100 text-left"><tr>{["ID", "Name", "Village", "Crop", "Est. qtl", "Mobile", "Status"].map((h) => <th key={h} className="p-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>{rows.map((f) => <tr key={f.id} className="border-t border-field-100"><td className="p-2">{f.code}</td><td className="p-2">{f.fullName}</td><td className="p-2">{f.village.name}</td><td className="p-2">{f.crop.toLowerCase()}</td><td className="p-2">{f.estQuantityQtl}</td><td className="p-2">{f.mobile}</td><td className="p-2">{f.status.toLowerCase()}</td></tr>)}
            {rows.length === 0 && <tr><td colSpan={7} className="p-4 text-center opacity-70">No farmers match. Register one or change the filters.</td></tr>}</tbody></table>
      </div>
    </div>
  );
}
