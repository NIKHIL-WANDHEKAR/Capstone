"use client";
import { useState } from "react";
import Link from "next/link";
import { Shield, Eye } from "lucide-react";
import { cn, capitalize, timeAgo, truncate } from "@/lib/utils";
import type { Finding } from "@/db/schema";

const SEVS = ["all", "critical", "high", "medium", "low"];
const STATUSES = ["all", "open", "in_progress", "fixed", "false_positive"];

export function FindingsClient({ findings }: { findings: Finding[] }) {
  const [sev, setSev] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = findings.filter((f) => {
    const ms = sev === "all" || f.severity === sev;
    const mst = status === "all" || f.status === status;
    const msrch = f.title.toLowerCase().includes(search.toLowerCase()) ||
      (f.filePath ?? "").toLowerCase().includes(search.toLowerCase());
    return ms && mst && msrch;
  });

  const counts = {
    critical: findings.filter((f) => f.severity === "critical").length,
    high: findings.filter((f) => f.severity === "high").length,
    medium: findings.filter((f) => f.severity === "medium").length,
    low: findings.filter((f) => f.severity === "low").length,
  };

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Findings</h1>
          <p className="text-sm text-txt-2 mt-1">{findings.length} total · {counts.critical} critical · {findings.filter((f) => f.status === "open").length} open</p>
        </div>
      </div>

      {/* Sev summary cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Critical", count: counts.critical, color: "border-t-red-500", valueColor: "text-red-400" },
          { label: "High", count: counts.high, color: "border-t-amber-500", valueColor: "text-amber-400" },
          { label: "Medium", count: counts.medium, color: "border-t-violet-500", valueColor: "text-violet-400" },
          { label: "Low", count: counts.low, color: "border-t-green-500", valueColor: "text-green-400" },
        ].map((c) => (
          <div key={c.label} className={cn("card-base p-4 border-t-2", c.color)}>
            <p className="text-xs text-txt-2 mb-1">{c.label}</p>
            <p className={cn("font-display text-2xl font-extrabold", c.valueColor)}>{c.count}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input className="input-base" placeholder="Search findings…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="flex gap-1 bg-bg-2 p-1 rounded-lg">
          {SEVS.map((s) => (
            <button key={s} onClick={() => setSev(s)}
              className={cn("px-3 py-1 rounded text-xs font-semibold capitalize transition-colors",
                sev === s ? "bg-bg-3 text-txt" : "text-txt-2 hover:text-txt")}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-1 bg-bg-2 p-1 rounded-lg">
          {STATUSES.map((s) => (
            <button key={s} onClick={() => setStatus(s)}
              className={cn("px-3 py-1 rounded text-xs font-semibold capitalize transition-colors",
                status === s ? "bg-bg-3 text-txt" : "text-txt-2 hover:text-txt")}>
              {s.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="card-base overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              {["ID", "Severity", "Title", "File", "Status", "Type", "CWE", "Assigned To", "Time", ""].map((h) => (
                <th key={h} className="table-th">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={10} className="table-td text-center py-12">
                  <Shield size={36} className="mx-auto text-txt-3 mb-3" />
                  <p className="text-txt-3">No findings match your filters.</p>
                </td>
              </tr>
            )}
            {filtered.map((f) => (
              <tr key={f.id} className="table-row">
                <td className="table-td font-mono text-xs text-accent">{f.id.slice(0, 8)}</td>
                <td className="table-td"><span className={cn("badge", `badge-${f.severity}`)}>{capitalize(f.severity)}</span></td>
                <td className="table-td font-semibold max-w-[220px]">{truncate(f.title, 50)}</td>
                <td className="table-td font-mono text-xs text-txt-2 max-w-[140px] truncate">{f.filePath ?? "—"}</td>
                <td className="table-td"><span className={cn("badge", `badge-${f.status}`)}>{capitalize(f.status.replace("_", " "))}</span></td>
                <td className="table-td text-txt-2 text-xs">{f.type}</td>
                <td className="table-td font-mono text-xs text-txt-3">{f.cwe ?? "—"}</td>
                <td className="table-td text-txt-2 text-xs">{f.assignedTo ? f.assignedTo.slice(0, 8) : "—"}</td>
                <td className="table-td text-txt-2 text-xs">{timeAgo(f.createdAt)}</td>
                <td className="table-td">
                  <Link href={`/findings/${f.id}`} className="btn-ghost py-1 px-2 text-xs"><Eye size={12} /></Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
