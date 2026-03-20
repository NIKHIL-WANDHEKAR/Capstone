"use client";
import { cn, capitalize, timeAgo } from "@/lib/utils";
import type { Finding, Scan } from "@/db/schema";
import Link from "next/link";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Download, RefreshCw } from "lucide-react";

const MONTHLY = [
  { month: "Oct", critical: 4, high: 18, medium: 35 },
  { month: "Nov", critical: 6, high: 22, medium: 40 },
  { month: "Dec", critical: 3, high: 15, medium: 32 },
  { month: "Jan", critical: 5, high: 19, medium: 38 },
  { month: "Feb", critical: 2, high: 12, medium: 28 },
  { month: "Mar", critical: 3, high: 12, medium: 28 },
];

const ISSUE_TYPES = [
  { type: "SQL Injection", count: 14 },
  { type: "XSS", count: 11 },
  { type: "Auth Bypass", count: 9 },
  { type: "Hardcoded Creds", count: 8 },
  { type: "Path Traversal", count: 7 },
  { type: "SSRF", count: 5 },
  { type: "XXE", count: 4 },
  { type: "RCE", count: 3 },
];

const PIE_COLORS = ["#E5534B", "#F5A623", "#7C6CF6", "#3FB950"];

const TT = {
  contentStyle: { background: "#0A1525", border: "1px solid rgba(0,210,220,0.15)", borderRadius: 8, fontSize: 12 },
  labelStyle: { color: "#DCE8F5" },
  itemStyle: { color: "#7A96B5" },
};

export function ResultsClient({ findings, scans }: { findings: Finding[]; scans: Scan[] }) {
  const sevData = [
    { name: "Critical", value: findings.filter((f) => f.severity === "critical").length || 3 },
    { name: "High", value: findings.filter((f) => f.severity === "high").length || 12 },
    { name: "Medium", value: findings.filter((f) => f.severity === "medium").length || 28 },
    { name: "Low", value: findings.filter((f) => f.severity === "low").length || 34 },
  ];
  const total = sevData.reduce((a, b) => a + b.value, 0);
  const openCount = findings.filter((f) => f.status === "open").length || 43;

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Results Dashboard</h1>
          <p className="text-sm text-txt-2 mt-1">Security analysis overview · All spaces</p>
        </div>
        <div className="flex gap-2">
          <select className="input-base py-1.5 text-xs">
            <option>Last 30 days</option><option>Last 90 days</option><option>All time</option>
          </select>
          <button className="btn-secondary"><RefreshCw size={13} /> Refresh</button>
          <button className="btn-secondary"><Download size={13} /> Export PDF</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Findings", value: total || 77, top: "bg-accent", grad: "from-accent/15" },
          { label: "Open Issues", value: openCount, top: "bg-red-500", grad: "from-red-500/12" },
          { label: "Avg Fix Time", value: "2.4d", top: "bg-green-500", grad: "from-green-500/12" },
          { label: "Remediation Rate", value: "68%", top: "bg-violet-500", grad: "from-violet-500/12" },
        ].map((k) => (
          <div key={k.label} className="kpi-card relative overflow-hidden">
            <div className={`absolute top-0 left-0 right-0 h-0.5 ${k.top}`} />
            <div className={`absolute inset-0 bg-gradient-to-b ${k.grad} to-transparent pointer-events-none`} />
            <p className="relative text-xs text-txt-2 mb-2">{k.label}</p>
            <p className="relative font-display text-3xl font-extrabold">{k.value}</p>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card-base p-5 col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-sm">Findings Over Time</h3>
            <div className="flex gap-3 text-[11px] text-txt-3">
              {[["#E5534B","Critical"],["#F5A623","High"],["#7C6CF6","Medium"]].map(([c,l]) => (
                <span key={l} className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm inline-block" style={{background:c}} />{l}</span>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={MONTHLY}>
              <defs>
                {[["c","#E5534B"],["h","#F5A623"],["m","#7C6CF6"]].map(([k,c]) => (
                  <linearGradient key={k} id={`r-${k}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={c} stopOpacity={0.3}/><stop offset="95%" stopColor={c} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,210,220,0.06)" />
              <XAxis dataKey="month" tick={{ fill: "#3D5470", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#3D5470", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...TT} />
              <Area type="monotone" dataKey="critical" stroke="#E5534B" fill="url(#r-c)" strokeWidth={2} />
              <Area type="monotone" dataKey="high" stroke="#F5A623" fill="url(#r-h)" strokeWidth={2} />
              <Area type="monotone" dataKey="medium" stroke="#7C6CF6" fill="url(#r-m)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card-base p-5">
          <h3 className="section-title text-sm mb-4">Severity Breakdown</h3>
          <ResponsiveContainer width="100%" height={130}>
            <PieChart>
              <Pie data={sevData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value">
                {sevData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip {...TT} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 mt-3">
            {sevData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs">
                <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{background:PIE_COLORS[i]}} />
                <span className="text-txt-2">{d.name}</span>
                <span className="ml-auto font-bold text-txt">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card-base p-5">
          <h3 className="section-title text-sm mb-4">Top Issue Types</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ISSUE_TYPES} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,210,220,0.06)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#3D5470", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="type" type="category" width={110} tick={{ fill: "#7A96B5", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...TT} />
              <Bar dataKey="count" fill="#7C6CF6" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-sm">Recent Findings</h3>
            <Link href="/findings" className="text-xs text-accent hover:underline">View all →</Link>
          </div>
          <table className="w-full">
            <thead>
              <tr>
                {["Severity","Title","Status"].map((h) => <th key={h} className="table-th text-[10px]">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {findings.slice(0, 6).map((f) => (
                <Link key={f.id} href={`/findings/${f.id}`} legacyBehavior><tr className="table-row">
                  <td className="table-td"><span className={cn("badge", `badge-${f.severity}`)}>{capitalize(f.severity ?? "")}</span></td>
                  <td className="table-td text-xs max-w-[160px] truncate">{f.title}</td>
                  <td className="table-td"><span className={cn("badge", `badge-${f.status}`)}>{capitalize((f.status ?? "").replace("_"," "))}</span></td>
                </tr></Link>
              ))}
              {findings.length === 0 && <tr><td colSpan={3} className="table-td text-center text-txt-3 py-6">No findings yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
