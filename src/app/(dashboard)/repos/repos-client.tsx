"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, RefreshCw, Settings, GitBranch, X } from "lucide-react";
import { cn, timeAgo } from "@/lib/utils";
import { toast } from "sonner";
import type { Repository } from "@/db/schema";

const STATUS_COLOR = { synced: "text-green-400", syncing: "text-accent", failed: "text-red-400", pending: "text-amber-400" };
const STATUS_DOT = { synced: "bg-green-400 shadow-[0_0_6px_#3FB950]", syncing: "bg-accent shadow-[0_0_6px_#00D4DC] animate-pulse", failed: "bg-red-400 shadow-[0_0_6px_#E5534B]", pending: "bg-amber-400" };

const PROVIDERS = [
  { id: "github", emoji: "🐙", name: "GitHub" },
  { id: "gitlab", emoji: "🦊", name: "GitLab" },
  { id: "bitbucket", emoji: "🪣", name: "Bitbucket" },
  { id: "azure", emoji: "☁️", name: "Azure DevOps" },
  { id: "manual", emoji: "🔗", name: "Manual URL" },
];

export function ReposClient({ repos: initialRepos }: { repos: Repository[] }) {
  const router = useRouter();
  const [repos, setRepos] = useState(initialRepos);
  const [showConnect, setShowConnect] = useState(false);
  const [provider, setProvider] = useState("github");
  const [form, setForm] = useState({ fullName: "", branch: "main", language: "", url: "" });
  const [connecting, setConnecting] = useState(false);

  async function connectRepo() {
    if (!form.fullName.trim() && !form.url.trim()) { toast.error("Repository name or URL required"); return; }
    setConnecting(true);
    try {
      const res = await fetch("/api/repos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, provider }),
      });
      if (!res.ok) throw new Error(await res.text());
      toast.success("Repository connected!");
      setShowConnect(false);
      setForm({ fullName: "", branch: "main", language: "", url: "" });
      router.refresh();
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setConnecting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Repositories</h1>
          <p className="text-sm text-txt-2 mt-1">{repos.length} connected repositories</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary"><RefreshCw size={14} /> Sync All</button>
          <button className="btn-primary" onClick={() => setShowConnect(true)}><Plus size={14} /> Connect Repository</button>
        </div>
      </div>

      {/* Connect panel */}
      {showConnect && (
        <div className="card-base p-5 border-accent/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-sm">Connect Repository</h3>
            <button className="btn-ghost p-1.5" onClick={() => setShowConnect(false)}><X size={14} /></button>
          </div>
          <div className="grid grid-cols-5 gap-2.5 mb-5">
            {PROVIDERS.map((p) => (
              <div key={p.id}
                className={cn("p-3 bg-bg-2 border rounded-lg text-center cursor-pointer transition-all",
                  provider === p.id ? "border-accent bg-accent/5" : "border-border hover:border-border-2")}
                onClick={() => setProvider(p.id)}>
                <div className="text-2xl mb-1">{p.emoji}</div>
                <p className="text-[11px] font-semibold text-txt-2">{p.name}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="col-span-2">
              <label className="form-label">Repository URL *</label>
              <input className="input-base w-full" placeholder="https://github.com/owner/repo"
                value={form.fullName || form.url} onChange={(e) => setForm({ ...form, fullName: e.target.value, url: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Branch</label>
              <input className="input-base w-full" placeholder="main"
                value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
            </div>
          </div>
          <div className="mb-4">
            <label className="form-label">Language (optional)</label>
            <select className="input-base" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
              <option value="">Auto-detect</option>
              <option>Python</option><option>JavaScript</option><option>TypeScript</option>
              <option>Java</option><option>Go</option><option>C++</option><option>Ruby</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={() => setShowConnect(false)}>Cancel</button>
            <button className="btn-primary" onClick={connectRepo} disabled={connecting}>
              {connecting ? "Connecting…" : "Connect & Configure"}
            </button>
          </div>
        </div>
      )}

      {/* Repo list */}
      <div className="space-y-2.5">
        {repos.length === 0 && (
          <div className="card-base p-12 text-center">
            <GitBranch size={40} className="mx-auto text-txt-3 mb-4" />
            <p className="text-txt-2">No repositories connected. Click "Connect Repository" to get started.</p>
          </div>
        )}
        {repos.map((r) => (
          <div key={r.id} className="card-base p-4 flex items-center gap-4 hover:border-border-2 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-bg-3 flex items-center justify-center text-xl flex-shrink-0">
              {r.provider === "github" ? "🐙" : r.provider === "gitlab" ? "🦊" : r.provider === "bitbucket" ? "🪣" : r.provider === "azure" ? "☁️" : "🔗"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-display font-bold text-[14px] text-txt">{r.fullName}</span>
                <code className="font-mono text-xs text-txt-2 bg-bg-3 px-1.5 py-0.5 rounded">{r.branch}</code>
                {r.language && <span className="text-[11px] bg-bg-3 text-txt-2 px-2 py-0.5 rounded-full font-semibold">{r.language}</span>}
                {r.stars && r.stars > 0 && <span className="text-[11px] bg-bg-3 text-txt-2 px-2 py-0.5 rounded-full font-semibold">⭐ {r.stars}</span>}
                {r.isPrivate && <span className="text-[11px] bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full font-semibold">Private</span>}
              </div>
              <p className="text-xs text-txt-3 mt-0.5">
                Last synced {r.lastSyncedAt ? timeAgo(r.lastSyncedAt) : "never"} · 
                Provider: {r.provider}
                {r.description && ` · ${r.description.substring(0, 60)}${r.description.length > 60 ? "..." : ""}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className={cn("w-2 h-2 rounded-full", STATUS_DOT[r.status ?? "pending"])} />
              <span className={cn("text-xs font-semibold capitalize", STATUS_COLOR[r.status ?? "pending"])}>{r.status}</span>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary py-1.5 px-3 text-xs"><RefreshCw size={12} /> Sync</button>
              <button className="btn-ghost py-1.5 px-2 text-xs"><Settings size={12} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
