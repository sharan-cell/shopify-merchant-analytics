"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { bestSellingProducts, repeatCustomerRate, returnsAndRefunds, salesTrends, totalRevenue, type OrderRow } from "@/lib/analytics";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const compactDate = (date: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(`${date}T00:00:00`));

export default function Dashboard({ rows, minDate, maxDate }: { rows: OrderRow[]; minDate: string; maxDate: string }) {
  const [startDate, setStartDate] = useState(minDate);
  const [endDate, setEndDate] = useState(maxDate);
  const revenue = useMemo(() => totalRevenue(rows, startDate, endDate), [rows, startDate, endDate]);
  const products = useMemo(() => bestSellingProducts(rows, startDate, endDate), [rows, startDate, endDate]);
  const trends = useMemo(() => salesTrends(rows, startDate, endDate), [rows, startDate, endDate]);
  const returns = useMemo(() => returnsAndRefunds(rows, startDate, endDate), [rows, startDate, endDate]);
  const repeat = useMemo(() => repeatCustomerRate(rows, startDate, endDate), [rows, startDate, endDate]);
  const orderCount = new Set(rows.filter((row) => row.order_date >= startDate && row.order_date <= endDate).map((row) => row.order_id)).size;

  return <main className="min-h-screen bg-[#f6f8fb] text-slate-950">
    <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10">
      <header className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">Merchant intelligence</p><h1 className="text-3xl font-semibold tracking-tight text-slate-900">Store performance</h1><p className="mt-2 text-sm text-slate-500">A clear view of how your Shopify store is moving.</p></div>
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"><label className="text-xs font-medium text-slate-500">From <input aria-label="Start date" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="ml-1 rounded-lg border-0 bg-slate-50 px-2 py-2 text-sm text-slate-700 outline-none" /></label><span className="text-slate-300">→</span><label className="text-xs font-medium text-slate-500">To <input aria-label="End date" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="ml-1 rounded-lg border-0 bg-slate-50 px-2 py-2 text-sm text-slate-700 outline-none" /></label></div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total revenue" value={money.format(revenue)} detail={`${orderCount} unique orders`} accent="emerald" />
        <MetricCard label="Refunds issued" value={money.format(returns.refundAmount)} detail={`${returns.returnedOrders} returned orders`} accent="rose" />
        <MetricCard label="Repeat customer rate" value={`${(repeat.rate * 100).toFixed(1)}%`} detail={`${repeat.repeatCustomers} of ${repeat.totalCustomers} customers`} accent="violet" />
        <MetricCard label="Units sold" value={products.reduce((sum, product) => sum + product.quantity, 0).toLocaleString()} detail={`${products.length} products`} accent="amber" />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <Panel title="Sales trend" subtitle="Revenue by order date"><div className="h-[310px] w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trends}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.24} /><stop offset="100%" stopColor="#10b981" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#e8edf2" /><XAxis dataKey="date" tickFormatter={compactDate} tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} /><YAxis tickFormatter={(value) => `$${value}`} tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} width={48} /><Tooltip formatter={(value) => money.format(Number(value))} labelFormatter={(label) => compactDate(String(label))} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 8px 24px rgba(15,23,42,.08)" }} /><Area type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={3} fill="url(#revenueFill)" /></AreaChart></ResponsiveContainer></div></Panel>
        <Panel title="Best-selling products" subtitle="Units sold in the selected period"><div className="h-[310px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={products.slice(0, 6)} layout="vertical" margin={{ left: 8, right: 12 }}><CartesianGrid horizontal={false} stroke="#e8edf2" /><XAxis type="number" hide /><YAxis type="category" dataKey="name" width={125} tickLine={false} axisLine={false} tick={{ fill: "#475569", fontSize: 11 }} /><Tooltip cursor={{ fill: "#f8fafc" }} formatter={(value) => [`${value} units`, "Sold"]} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} /><Bar dataKey="quantity" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={20} /></BarChart></ResponsiveContainer></div></Panel>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Panel title="Returns & refunds" subtitle="Returns grouped by return date"><div className="grid grid-cols-2 gap-3"><SmallStat label="Returned orders" value={returns.returnedOrders} /><SmallStat label="Returned line items" value={returns.returnedLineItems} /><SmallStat label="Refund amount" value={money.format(returns.refundAmount)} /><SmallStat label="Return share" value={`${orderCount ? ((returns.returnedOrders / orderCount) * 100).toFixed(1) : "0.0"}%`} /></div><p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-400">Return metrics use <span className="font-medium text-slate-500">return_date</span>; sales metrics use <span className="font-medium text-slate-500">order_date</span>.</p></Panel>
        <Panel title="Revenue by day" subtitle={`${trends.length} selling days in the selected period`}><div className="space-y-3">{trends.slice(-5).reverse().map((trend) => <div key={trend.date} className="flex items-center gap-3 text-sm"><span className="w-14 text-slate-400">{compactDate(trend.date)}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(7, (trend.revenue / Math.max(...trends.map((item) => item.revenue), 1)) * 100)}%` }} /></div><span className="w-16 text-right font-medium text-slate-700">{money.format(trend.revenue)}</span></div>)}</div></Panel>
      </section>
      <footer className="mt-8 text-xs text-slate-400">Source: Store Order History, May to October 2025.csv · {rows.length} line items</footer>
    </div>
  </main>;
}

function Panel({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) { return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.03)]"><div className="mb-5"><h2 className="font-semibold text-slate-900">{title}</h2><p className="mt-1 text-xs text-slate-400">{subtitle}</p></div>{children}</div>; }
function MetricCard({ label, value, detail, accent }: { label: string; value: string; detail: string; accent: string }) { const colors: Record<string, string> = { emerald: "bg-emerald-50 text-emerald-600", rose: "bg-rose-50 text-rose-600", violet: "bg-violet-50 text-violet-600", amber: "bg-amber-50 text-amber-600" }; return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.03)]"><div className="flex items-center justify-between"><p className="text-sm text-slate-500">{label}</p><span className={`h-2.5 w-2.5 rounded-full ${colors[accent]}`} /></div><p className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">{value}</p><p className="mt-1 text-xs text-slate-400">{detail}</p></div>; }
function SmallStat({ label, value }: { label: string; value: string | number }) { return <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-2 text-lg font-semibold text-slate-800">{value}</p></div>; }

