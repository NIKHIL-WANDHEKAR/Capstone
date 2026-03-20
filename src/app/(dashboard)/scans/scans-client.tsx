"use client";
import { useState } from "react";
import Link from "next/link";
import { Plus, Download, Eye } from "lucide-react";
import { cn, capitalize, timeAgo, formatDuration } from "@/lib/utils";
import type { Scan } from "@/db/schema";

type ScanRow = Scan & { repoName: string | null };

const FILTERS = ["all", "running", "completed", "failed", "queued"];

export function ScansClient({ scans }: { scans: ScanRow[] }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = scans.filter((s) => {
    const matchFilter = filter === "all" || s.status === filter;
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Scan History</h1>
          <p className="text-sm text-txt-2 mt-1">{scans.length} total scans</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary"><Download size={14} /> Export CSV</button>
          <Link href="/scans/new" className="btn-primary"><Plus size={14} /> New Scan</Link>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex gap-1 bg-bg-2 p-1 rounded-lg">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-3 py-1.5 rounded-md text-[13px] font-semibold transition-colors capitalize",
                filter === f ? "bg-bg-3 text-txt" : "text-txt-2 hover:text-txt")}>
              {f}
            </button>
          ))}
        </div>
        <input className="input-base" placeholder="Search scans…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="card-base overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              {["Scan","Status","Repository","Branch","Initiated By","Findings","Duration","Time","Actions"].map((h) => (
                <th key={h} className="table-th">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="table-td text-center py-12 text-txt-3">No scans found.</td></tr>
            )}
            {filtered.map((s) => (
              <tr key={s.id} className="table-row">
                <td className="table-td font-semibold max-w-[160px] truncate">{s.name}</td>
                <td className="table-td">
                  <span className={cn("badge", `badge-${s.status}`)}>
                    {s.status === "running" && <span className="animate-pulse mr-1">●</span>}
                    {capitalize(s.status)}
                  </span>
                </td>
                <td className="table-td font-mono text-xs text-accent truncate max-w-[140px]">{s.repoName ?? "—"}</td>
                <td className="table-td font-mono text-xs">{s.branch}</td>
                <td className="table-td text-txt-2 text-xs">{s.initiatedBy?.slice(0, 8) ?? "System"}</td>
                <td className="table-td">
                  {s.totalFindings !== null && s.totalFindings !== undefined
                    ? <span className={cn("font-bold", s.totalFindings > 5 ? "text-amber-400" : "text-green-400")}>{s.totalFindings}</span>
                    : <span className="text-txt-3">—</span>}
                </td>
                <td className="table-td text-txt-2 text-xs">{formatDuration(s.duration)}</td>
                <td className="table-td text-txt-2 text-xs">{timeAgo(s.createdAt)}</td>
                <td className="table-td">
                  <Link href={`/scans/${s.id}`} className="btn-ghost py-1 px-2 text-xs"><Eye size={12} /></Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
