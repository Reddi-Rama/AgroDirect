"use client";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";

type D = { isDemoData: boolean; kpis: Record<string, number | null>; charts: { villageWise: { village: string; qtl: number }[]; modelSplit: { model: string; qtl: number }[]; paymentStatus: { status: string; amount: number }[]; expenses: { category: string; amount: number }[] } };
const COLORS = ["#2f6b3f", "#e0b43a", "#a2522f", "#7aa37f", "#b8861b"];
const num = (n: number | null | undefined, d = 0) => n == null ? "—" : n.toLocaleString("en-IN", { maximumFractionDigits: d });
const inr = (n: number | null | undefined) => n == null ? "—" : "₹" + num(n);

export default function Dashboard() {
  const [d, setD] = useState<D | null>(null); const [err, setErr] = useState("");
  useEffect(() => { fetch("/api/dashboard").then(async (r) => r.ok ? setD(await r.json()) : setErr((await r.json()).error)); }, []);
  if (err) return <p className="err">{err}</p>;
  if (!d) return <p>Loading…</p>;
  const k = d.kpis;
  const tiles: [string, string][] = [
    ["Farmers registered", num(k.farmers)], ["Active villages", num(k.activeVillages)], ["Mediators", num(k.mediators)], ["Active plans", num(k.activePlans)],
    ["Collected (qtl)", num(k.collectedQtl)], ["Awaiting delivery (qtl)", num(k.awaitingDeliveryQtl)], ["Received (qtl)", num(k.receivedQtl)],
    ["Accepted (qtl)", num(k.acceptedQtl)], ["Rejected (qtl)", num(k.rejectedQtl)], ["Free storage (qtl)", num(k.availableCapacityQtl)],
    ...(k.avgCostPerQtl !== undefined ? ([["Pending farmer payments", inr(k.farmerPaymentsPending)], ["Transport spend", inr(k.transportSpend)], ["Avg cost / accepted qtl", inr(k.avgCostPerQtl)]] as [string, string][]) : []),
  ];
  return (
    <div className="space-y-5">
      <header className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold">Procurement overview</h1>
        {d.isDemoData && <span className="rounded bg-wheat-100 px-2 py-1 text-xs text-wheat-600">Demo data</span>}
      </header>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map(([l, v]) => <div key={l} className="panel"><div className="text-xs opacity-70">{l}</div><div className="text-xl font-semibold">{v}</div></div>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel"><h2 className="mb-2 font-medium">Collected by village (qtl)</h2>
          <ResponsiveContainer width="100%" height={240}><BarChart data={d.charts.villageWise}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="village" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Bar dataKey="qtl" fill="#2f6b3f" /></BarChart></ResponsiveContainer></div>
        <div className="panel"><h2 className="mb-2 font-medium">Direct vs mediator (accepted qtl)</h2>
          <ResponsiveContainer width="100%" height={240}><PieChart><Pie data={d.charts.modelSplit} dataKey="qtl" nameKey="model" outerRadius={85} label>{d.charts.modelSplit.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>
        {d.charts.expenses.length > 0 && <div className="panel"><h2 className="mb-2 font-medium">Expense breakdown (₹)</h2>
          <ResponsiveContainer width="100%" height={240}><BarChart data={d.charts.expenses}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="category" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Bar dataKey="amount" fill="#e0b43a" /></BarChart></ResponsiveContainer></div>}
        {d.charts.paymentStatus.length > 0 && <div className="panel"><h2 className="mb-2 font-medium">Payments by status (₹)</h2>
          <ResponsiveContainer width="100%" height={240}><PieChart><Pie data={d.charts.paymentStatus} dataKey="amount" nameKey="status" outerRadius={85} label>{d.charts.paymentStatus.map((_, i) => <Cell key={i} fill={COLORS[i % 5]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>}
      </div>
    </div>
  );
}
