"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, X, Check, AlertCircle } from "lucide-react";
import { cn, capitalize, formatDuration, timeAgo } from "@/lib/utils";
import type { Scan } from "@/db/schema";

interface ScanWithLogs extends Scan {
  logs: Array<{ id: string; level: string; message: string; createdAt: number | null }>;
}

const STAGES = [
  "Cloning repository",
  "Parsing AST",
  "Running SAST",
  "ML Inference",
  "Generating report",
];

export default function ScanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [scan, setScan] = useState<ScanWithLogs | null>(null);

  useEffect(() => {
    async function fetchScan() {
      const res = await fetch(`/api/scans/${id}`);
      if (res.ok) setScan(await res.json());
    }
    fetchScan();
    // Poll while running
    const interval = setInterval(async () => {
      const res = await fetch(`/api/scans/${id}`);
      if (res.ok) {
        const data = await res.json();
        setScan(data);
        if (data.status !== "running" && data.status !== "queued") clearInterval(interval);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [id]);

  if (!scan) return <div className="flex items-center justify-center h-64 text-txt-2">Loading…</div>;

  const isRunning = scan.status === "running" || scan.status === "queued";
  const currentStageIdx = STAGES.findIndex((s) => s === scan.currentStage);

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <button onClick={() => router.push("/scans")} className="flex items-center gap-1.5 text-xs text-txt-3 hover:text-accent transition-colors mb-2">
            <ArrowLeft size={12} /> Scans
          </button>
          <h1 className="page-title">{scan.name}</h1>
          <p className="text-sm text-txt-2 mt-1">
            Branch: <span className="font-mono text-accent">{scan.branch}</span> ·
            Started {timeAgo(scan.startedAt ?? scan.createdAt)} ·
            <span className={cn("ml-1 badge", `badge-${scan.status}`)}>{capitalize(scan.status ?? "")}</span>
          </p>
        </div>
        {isRunning && (
          <button className="btn-danger" onClick={async () => {
            await fetch(`/api/scans/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "cancelled" }) });
            router.push("/scans");
          }}>
            <X size={14} /> Cancel Scan
          </button>
        )}
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Progress", value: `${scan.progress ?? 0}%`, color: "border-t-accent" },
          { label: "Findings So Far", value: scan.totalFindings ?? 0, color: "border-t-amber-500" },
          { label: "Duration", value: formatDuration(scan.duration), color: "border-t-violet-500" },
          { label: "Stage", value: scan.currentStage ?? "Queued", color: "border-t-green-500" },
        ].map((k) => (
          <div key={k.label} className={cn("kpi-card border-t-2", k.color)}>
            <p className="text-xs text-txt-2 mb-2">{k.label}</p>
            <p className="font-display font-extrabold text-2xl truncate">{k.value}</p>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      {isRunning && (
        <div>
          <div className="flex justify-between text-xs text-txt-2 mb-2">
            <span>{scan.currentStage ?? "Initializing"}</span>
            <span>{scan.progress ?? 0}%</span>
          </div>
          <div className="h-2 bg-bg-3 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-accent to-accent-2 rounded-full transition-all duration-500"
              style={{ width: `${scan.progress ?? 0}%` }} />
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {/* Stages */}
        <div className="card-base p-5">
          <h3 className="section-title text-sm mb-4">Analysis Stages</h3>
          {STAGES.map((s, i) => {
            const isDone = scan.status === "completed" || (isRunning && i < currentStageIdx);
            const isActive = isRunning && i === currentStageIdx;
            return (
              <div key={s} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm",
                  isDone ? "bg-green-500/15 text-green-400" : isActive ? "bg-accent/10 text-accent animate-pulse" : "bg-bg-3 text-txt-3")}>
                  {isDone ? <Check size={14} /> : isActive ? "⟳" : i + 1}
                </div>
                <div className="flex-1">
                  <p className={cn("text-sm font-semibold", i > currentStageIdx && !isDone ? "text-txt-3" : "text-txt")}>{s}</p>
                </div>
                {isDone && <span className="text-xs text-green-400">✓ Done</span>}
                {isActive && <span className="text-xs text-accent animate-pulse">Running…</span>}
              </div>
            );
          })}
        </div>

        {/* Logs */}
        <div className="card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-sm">Scan Logs</h3>
            {isRunning && <span className="text-xs text-green-400 animate-pulse">● Live</span>}
          </div>
          <div className="bg-bg-0 rounded-lg p-4 h-[260px] overflow-y-auto font-mono text-xs leading-7 space-y-0.5">
            {scan.logs?.length === 0 && <p className="text-txt-3">Waiting for logs…</p>}
            {scan.logs?.map((log) => (
              <div key={log.id} className={cn(
                log.level === "info" ? "text-accent" :
                log.level === "success" ? "text-green-400" :
                log.level === "warn" ? "text-amber-400" :
                log.level === "error" ? "text-red-400" : "text-txt-2"
              )}>{log.message}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Results summary if completed */}
      {scan.status === "completed" && (
        <div className="card-base p-5">
          <h3 className="section-title text-sm mb-4">Scan Results</h3>
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "Total", value: scan.totalFindings, color: "text-txt" },
              { label: "Critical", value: scan.criticalCount, color: "text-red-400" },
              { label: "High", value: scan.highCount, color: "text-amber-400" },
              { label: "Medium", value: scan.mediumCount, color: "text-violet-400" },
            ].map((s) => (
              <div key={s.label} className="text-center p-3 bg-bg-2 rounded-lg">
                <p className={cn("font-display font-extrabold text-3xl", s.color)}>{s.value ?? 0}</p>
                <p className="text-xs text-txt-2 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-4">
            <button className="btn-primary" onClick={() => router.push("/findings")}>View Findings</button>
            <button className="btn-secondary" onClick={() => router.push("/results")}>Open Dashboard</button>
          </div>
        </div>
      )}
    </div>
  );
}
