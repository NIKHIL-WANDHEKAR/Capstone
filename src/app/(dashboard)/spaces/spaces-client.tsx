"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users, Activity, AlertTriangle, Layers, X } from "lucide-react";
import { cn, timeAgo } from "@/lib/utils";
import { toast } from "sonner";

type SpaceWithStats = {
  id: string; name: string; description: string | null;
  type: string | null; memberCount: number; scanCount: number;
  criticalCount: number; highCount: number; createdAt: number | null;
  role: string | null;
};

const typeColor: Record<string, string> = {
  Production: "text-red-400",
  Development: "text-green-400",
  Sandbox: "text-amber-400",
};

export function SpacesClient({ spaces, userId }: { spaces: SpaceWithStats[]; userId: string }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", type: "Development", maxScans: 100, storage: 50 });

  const filtered = spaces.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  async function createSpace() {
    if (!form.name.trim()) { toast.error("Space name is required"); return; }
    setCreating(true);
    try {
      const res = await fetch("/api/spaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await res.text());
      toast.success("Space created!");
      setShowModal(false);
      setForm({ name: "", description: "", type: "Development", maxScans: 100, storage: 50 });
      router.refresh();
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Spaces</h1>
          <p className="text-sm text-txt-2 mt-1">{spaces.length} workspaces you have access to</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={14} /> New Space
        </button>
      </div>

      <input
        className="input-base max-w-xs"
        placeholder="Search spaces…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="grid grid-cols-2 gap-4">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="card-base p-5 cursor-pointer hover:border-accent/40 transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)]"
            onClick={() => router.push(`/spaces/${s.id}`)}
          >
            <div className="flex items-start justify-between mb-1">
              <span className={cn("text-[10px] font-bold uppercase tracking-wider", typeColor[s.type ?? "Development"])}>
                {s.type}
              </span>
              {s.criticalCount > 0 && (
                <span className="text-xs font-bold text-red-400">{s.criticalCount} critical</span>
              )}
            </div>
            <h3 className="font-display font-bold text-[16px] text-txt mt-2 mb-1">{s.name}</h3>
            <p className="text-[12.5px] text-txt-2 mb-4 line-clamp-2">{s.description ?? "No description"}</p>

            <div className="flex gap-4 text-[12px] text-txt-2 mb-4">
              <span className="flex items-center gap-1.5"><Users size={12} />{s.memberCount} members</span>
              <span className="flex items-center gap-1.5"><Activity size={12} />{s.scanCount} scans</span>
              <span className="flex items-center gap-1.5"><AlertTriangle size={12} />{s.highCount} high</span>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-txt-3 mb-1">
                <span>Security Score</span>
                <span>{Math.max(20, 100 - s.criticalCount * 15 - s.highCount * 5)}/100</span>
              </div>
              <div className="h-1.5 bg-bg-3 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400"
                  style={{ width: `${Math.max(20, 100 - s.criticalCount * 15 - s.highCount * 5)}%` }}
                />
              </div>
            </div>

            <div className="mt-3 text-[10.5px] text-txt-3">Your role: <span className={cn("font-semibold", "badge", `badge-${s.role}`)}>{s.role}</span></div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-2 card-base p-12 text-center">
            <Layers size={40} className="mx-auto text-txt-3 mb-4" />
            <p className="text-txt-2">No spaces found. Create your first space to get started.</p>
          </div>
        )}
      </div>

      {/* Create Space Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center" onClick={() => setShowModal(false)}>
          <div className="card-base w-[480px] p-7 border-border-2 shadow-2xl animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-lg">Create New Space</h2>
              <button onClick={() => setShowModal(false)} className="btn-ghost p-1.5"><X size={16} /></button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="form-label">Space Name *</label>
                <input className="input-base w-full" placeholder="e.g. Backend Security"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Description</label>
                <textarea className="input-base w-full resize-none" rows={3} placeholder="Describe this space…"
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Space Type</label>
                <select className="input-base w-full" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option>Development</option>
                  <option>Production</option>
                  <option>Sandbox</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Max Scans/Month</label>
                  <input type="number" className="input-base w-full" value={form.maxScans}
                    onChange={(e) => setForm({ ...form, maxScans: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="form-label">Storage Limit (GB)</label>
                  <input type="number" className="input-base w-full" value={form.storage}
                    onChange={(e) => setForm({ ...form, storage: Number(e.target.value) })} />
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={createSpace} disabled={creating}>
                {creating ? "Creating…" : "Create Space"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
