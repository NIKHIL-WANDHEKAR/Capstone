"use client";
import Link from "next/link";
import {
  Shield, AlertTriangle, Activity, Zap, ArrowRight,
  TrendingDown, RefreshCw, Plus,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { cn, timeAgo, capitalize } from "@/lib/utils";
import type { Space, Scan, Finding } from "@/db/schema";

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
];

const PIE_COLORS = ["#E5534B", "#F5A623", "#7C6CF6", "#3FB950"];

const TooltipStyle = {
  contentStyle: { background: "#0A1525", border: "1px solid rgba(0,210,220,0.15)", borderRadius: 8 },
  labelStyle: { color: "#DCE8F5" },
  itemStyle: { color: "#7A96B5" },
};

interface Props {
  spaces: Space[];
  recentScans: Scan[];
  recentFindings: Finding[];
  stats: { totalFindings: number; criticalCount: number; openCount: number; totalSpaces: number };
}

const sevBadge: Record<string, string> = {
  critical: "badge badge-critical",
  high: "badge badge-high",
  medium: "badge badge-medium",
  low: "badge badge-low",
};

const statusBadge: Record<string, string> = {
  completed: "badge badge-completed",
  running: "badge badge-running",
  failed: "badge badge-failed",
  queued: "badge badge-queued",
  cancelled: "badge badge-cancelled",
};

export function DashboardClient({ spaces, recentScans, recentFindings, stats }: Props) {
  const sevData = [
    { name: "Critical", value: stats.criticalCount || 3 },
    { name: "High", value: 12 },
    { name: "Medium", value: 28 },
    { name: "Low", value: 34 },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-sm text-txt-2 mt-1">
            {spaces[0]?.name ?? "Overview"} — Security analysis summary
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary"><RefreshCw size={14} /> Refresh</button>
          <Link href="/scans/new" className="btn-primary"><Plus size={14} /> New Scan</Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Findings", value: stats.totalFindings || 77, icon: Shield, color: "from-accent/20 to-transparent", top: "bg-accent" },
          { label: "Critical Issues", value: stats.criticalCount || 3, icon: AlertTriangle, color: "from-red-500/15 to-transparent", top: "bg-red-500" },
          { label: "Scans This Month", value: 42, icon: Activity, color: "from-violet-500/15 to-transparent", top: "bg-violet-500" },
          { label: "Avg Fix Time", value: "2.4d", icon: Zap, color: "from-green-500/15 to-transparent", top: "bg-green-500" },
        ].map((k, i) => (
          <div key={i} className="kpi-card">
            <div className={`absolute top-0 left-0 right-0 h-0.5 ${k.top}`} />
            <div className={`absolute inset-0 bg-gradient-to-b ${k.color} pointer-events-none`} />
            <div className="relative flex items-center justify-between mb-2">
              <span className="text-xs text-txt-2 font-medium">{k.label}</span>
              <k.icon size={15} className="text-txt-3" />
            </div>
            <div className="relative font-display text-3xl font-extrabold text-txt">{k.value}</div>
            <div className="relative flex items-center gap-1 mt-2 text-xs text-green-400 font-semibold">
              <TrendingDown size={11} /> improving vs last month
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card-base p-5 col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-[14px]">Vulnerabilities Over Time</h3>
            <div className="flex gap-3 text-[11px] text-txt-3">
              {[["#E5534B","Critical"],["#F5A623","High"],["#7C6CF6","Medium"]].map(([c,l]) => (
                <span key={l} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm inline-block" style={{background:c}} />{l}
                </span>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={MONTHLY}>
              <defs>
                {[["critical","#E5534B"],["high","#F5A623"],["medium","#7C6CF6"]].map(([k,c]) => (
                  <linearGradient key={k} id={`g-${k}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={c} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={c} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,210,220,0.06)" />
              <XAxis dataKey="month" tick={{ fill: "#3D5470", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#3D5470", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...TooltipStyle} />
              <Area type="monotone" dataKey="critical" stroke="#E5534B" fill="url(#g-critical)" strokeWidth={2} />
              <Area type="monotone" dataKey="high" stroke="#F5A623" fill="url(#g-high)" strokeWidth={2} />
              <Area type="monotone" dataKey="medium" stroke="#7C6CF6" fill="url(#g-medium)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card-base p-5">
          <h3 className="section-title text-[14px] mb-4">Severity Distribution</h3>
          <ResponsiveContainer width="100%" height={130}>
            <PieChart>
              <Pie data={sevData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value">
                {sevData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip {...TooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {sevData.map((d, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm" style={{background:PIE_COLORS[i]}} />
                  <span className="text-txt-2">{d.name}</span>
                </span>
                <span className="font-bold text-txt">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Top issue types */}
        <div className="card-base p-5">
          <h3 className="section-title text-[14px] mb-4">Top Issue Types</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={ISSUE_TYPES} layout="vertical" margin={{ left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,210,220,0.06)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#3D5470", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="type" type="category" width={100} tick={{ fill: "#7A96B5", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...TooltipStyle} />
              <Bar dataKey="count" fill="#7C6CF6" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent findings */}
        <div className="card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-[14px]">Recent Findings</h3>
            <Link href="/findings" className="btn-ghost text-xs py-1">View all <ArrowRight size={12} /></Link>
          </div>
          <div className="space-y-2">
            {recentFindings.slice(0, 5).map((f) => (
              <Link key={f.id} href={`/findings/${f.id}`}
                className="flex items-center gap-3 p-2.5 rounded-md hover:bg-bg-2 transition-colors">
                <span className={cn("badge", `badge-${f.severity}`)}>
                  {capitalize(f.severity)}
                </span>
                <span className="flex-1 text-xs text-txt truncate">{f.title}</span>
                <span className="text-[10.5px] text-txt-3">{timeAgo(f.createdAt)}</span>
              </Link>
            ))}
            {recentFindings.length === 0 && (
              <p className="text-sm text-txt-3 text-center py-6">No findings yet. Run a scan to get started.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent scans */}
      <div className="card-base p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title text-[14px]">Recent Scans</h3>
          <Link href="/scans" className="btn-ghost text-xs py-1">View all <ArrowRight size={12} /></Link>
        </div>
        <table className="w-full">
          <thead>
            <tr>
              {["Scan","Status","Branch","Initiator","Findings","Time"].map((h) => (
                <th key={h} className="table-th">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentScans.length === 0 && (
              <tr><td colSpan={6} className="table-td text-center text-txt-3 py-8">No scans yet.</td></tr>
            )}
            {recentScans.map((s) => (
              <tr key={s.id} className="table-row">
                <td className="table-td font-semibold">{s.name}</td>
                <td className="table-td"><span className={cn("badge", `badge-${s.status}`)}>{capitalize(s.status)}</span></td>
                <td className="table-td font-mono text-xs text-accent">{s.branch}</td>
                <td className="table-td text-txt-2">{s.initiatedBy?.slice(0,8) ?? "System"}</td>
                <td className="table-td font-bold text-amber-400">{s.totalFindings ?? "—"}</td>
                <td className="table-td text-txt-2">{timeAgo(s.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
