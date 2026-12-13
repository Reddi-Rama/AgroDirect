"use client";
import { useEffect, useState } from "react";

type V = { id: string; name: string; mandal: string; district: string; lat: number | null; lng: number | null; collectionPoint: string | null; coordinator: string | null; farmers: number; estimatedQtl: number; collectedQtl: number };

export default function Villages() {
  const [rows, setRows] = useState<V[]>([]);
  useEffect(() => { fetch("/api/villages").then((r) => r.ok ? r.json() : []).then(setRows); }, []);
  const pts = rows.filter((v) => v.lat != null && v.lng != null);
  const minLat = Math.min(...pts.map((p) => p.lat!)), maxLat = Math.max(...pts.map((p) => p.lat!));
  const minLng = Math.min(...pts.map((p) => p.lng!)), maxLng = Math.max(...pts.map((p) => p.lng!));
  const x = (lng: number) => 30 + ((lng - minLng) / (maxLng - minLng || 1)) * 340;
  const y = (lat: number) => 270 - ((lat - minLat) / (maxLat - minLat || 1)) * 240;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Villages</h1>
      <div className="grid gap-4 lg:grid-cols-[1fr_24rem]">
        <div className="panel overflow-x-auto p-0">
          <table className="w-full text-sm"><thead className="bg-field-100 text-left"><tr>{["Village", "Mandal", "Farmers", "Estimated qtl", "Collected qtl", "Pending qtl", "Coordinator"].map((h) => <th key={h} className="p-2 font-medium">{h}</th>)}</tr></thead>
            <tbody>{rows.map((v) => <tr key={v.id} className="border-t border-field-100"><td className="p-2">{v.name}</td><td className="p-2">{v.mandal}</td><td className="p-2">{v.farmers}</td><td className="p-2">{v.estimatedQtl}</td><td className="p-2">{v.collectedQtl}</td><td className="p-2">{Math.max(v.estimatedQtl - v.collectedQtl, 0)}</td><td className="p-2">{v.coordinator ?? "Unassigned"}</td></tr>)}</tbody></table>
        </div>
        <div className="panel">
          <h2 className="mb-1 font-medium">Collection points</h2>
          <p className="mb-2 text-xs opacity-70">Demo map: villages plotted from stored coordinates (approximate demo values). Not a live map service.</p>
          <svg viewBox="0 0 400 300" className="w-full rounded bg-field-100" role="img" aria-label="Demo map of village collection points">
            {pts.map((p) => <g key={p.id}><circle cx={x(p.lng!)} cy={y(p.lat!)} r={6} fill="#2f6b3f" /><text x={x(p.lng!) + 9} y={y(p.lat!) + 4} fontSize={11} fill="#14281b">{p.name}</text></g>)}
          </svg>
        </div>
      </div>
    </div>
  );
}
