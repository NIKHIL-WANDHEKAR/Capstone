"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Zap, GitBranch } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Repository } from "@/db/schema";

const STEPS = ["Basic Setup", "Analysis", "ML Model", "Schedule", "Review"];

const ANALYSES = [
  { id: "sast", title: "Security Vulnerabilities (SAST)", desc: "SQL injection, XSS, buffer overflows, auth bypasses, and 200+ patterns." },
  { id: "logic", title: "Logic Flow Analysis", desc: "Business logic flaws, incorrect state transitions, race conditions." },
  { id: "syntax", title: "Syntax Error Detection", desc: "Dead code, type mismatches, undefined behavior, unreachable branches." },
  { id: "deps", title: "Dependency Scanning", desc: "Third-party CVEs, license compliance, outdated packages." },
];

const ML_MODELS = [
  { id: "general", name: "General Security V2", desc: "Best coverage for web apps and APIs. Recommended.", tag: "Recommended", acc: "98.2%" },
  { id: "finance", name: "Business Logic — Finance", desc: "Tuned for banking, payment, fintech. Detects fraud patterns.", tag: "Specialized", acc: "99.1%" },
  { id: "owasp", name: "OWASP Top 10 Focused", desc: "Maps all findings to OWASP categories for compliance.", tag: "Compliance", acc: "97.5%" },
  { id: "custom", name: "Custom Rules (Advanced)", desc: "Define custom Semgrep-compatible rules.", tag: "Advanced", acc: "—" },
];

const SCHEDULES = [
  { id: "once", label: "One-time scan", desc: "Run immediately when you click Launch" },
  { id: "daily", label: "Daily at 2:00 AM", desc: "Runs every day at the configured time" },
  { id: "weekly", label: "Weekly on Monday", desc: "Runs every Monday at midnight UTC" },
  { id: "on-commit", label: "On every commit (webhook)", desc: "Triggers automatically on push events" },
];

export default function NewScanPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [form, setForm] = useState({
    repoId: "",
    name: "",
    branch: "main",
    description: "",
    analyses: ["sast", "logic"],
    model: "general",
    schedule: "once",
  });

  // Load repositories on component mount
  useEffect(() => {
    fetch("/api/repos")
      .then((res) => res.json())
      .then((data) => setRepos(data))
      .catch((err) => console.error("Failed to load repositories:", err));
  }, []);

  function toggleAnalysis(id: string) {
    setForm((f) => ({
      ...f,
      analyses: f.analyses.includes(id)
        ? f.analyses.filter((a) => a !== id)
        : [...f.analyses, id],
    }));
  }

  async function launch() {
    if (!form.name.trim()) { toast.error("Scan name is required"); setStep(0); return; }
    if (!form.repoId.trim()) { toast.error("Repository selection is required"); setStep(0); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      toast.success("Scan launched!");
      router.push(`/scans/${data.id}`);
    } catch (e: unknown) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container max-w-3xl">
      <div>
        <h1 className="page-title">Configure New Scan</h1>
        <p className="text-sm text-txt-2 mt-1">Set up analysis parameters for your codebase</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-0">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center">
            <div className="flex items-center gap-2">
              <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                i < step ? "bg-green-500 text-white" : i === step ? "bg-accent text-bg-0" : "bg-bg-3 text-txt-3 border border-border")}>
                {i < step ? <Check size={12} /> : i + 1}
              </div>
              <span className={cn("text-xs font-semibold hidden sm:block", i === step ? "text-txt" : "text-txt-2")}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn("h-px w-8 mx-2", i < step ? "bg-green-500" : "bg-border")} />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="card-base p-6 animate-fade-in">
        {step === 0 && (
          <div className="space-y-4">
            <h3 className="section-title">Basic Settings</h3>
            <div>
              <label className="form-label">Repository *</label>
              <select className="input-base w-full" value={form.repoId} onChange={(e) => setForm({ ...form, repoId: e.target.value })}>
                <option value="">Select a repository</option>
                {repos.map((repo) => (
                  <option key={repo.id} value={repo.id}>
                    {repo.fullName} {repo.isPrivate && "(Private)"} {repo.stars && `⭐ ${repo.stars}`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Scan Name *</label>
              <input className="input-base w-full" placeholder="Production Security Audit"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Branch / Tag</label>
                <select className="input-base w-full" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                  <option>main</option><option>develop</option><option>release/2.1</option>
                </select>
              </div>
              <div>
                <label className="form-label">Description (optional)</label>
                <input className="input-base w-full" placeholder="Weekly security review…"
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="section-title">Analysis Selection</h3>
              <div className="flex gap-2">
                <button className="btn-secondary py-1 px-3 text-xs" onClick={() => setForm((f) => ({ ...f, analyses: ANALYSES.map((a) => a.id) }))}>Select All</button>
                <button className="btn-secondary py-1 px-3 text-xs" onClick={() => setForm((f) => ({ ...f, analyses: ["sast", "logic"] }))}>Recommended</button>
              </div>
            </div>
            {ANALYSES.map((a) => (
              <div key={a.id}
                className={cn("flex items-start gap-3 p-3.5 border rounded-lg cursor-pointer transition-all",
                  form.analyses.includes(a.id) ? "border-accent bg-accent/5" : "border-border hover:border-border-2")}
                onClick={() => toggleAnalysis(a.id)}>
                <div className={cn("w-4.5 h-4.5 rounded border-2 flex items-center justify-center mt-0.5 flex-shrink-0 transition-all",
                  form.analyses.includes(a.id) ? "bg-accent border-accent" : "border-border-2")}>
                  {form.analyses.includes(a.id) && <Check size={10} className="text-bg-0" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-txt mb-0.5">{a.title}</p>
                  <p className="text-xs text-txt-2">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h3 className="section-title">ML Model Selection</h3>
            {ML_MODELS.map((m) => (
              <div key={m.id}
                className={cn("flex items-start gap-3 p-3.5 border rounded-lg cursor-pointer transition-all",
                  form.model === m.id ? "border-accent bg-accent/5" : "border-border hover:border-border-2")}
                onClick={() => setForm({ ...form, model: m.id })}>
                <div className={cn("w-4 h-4 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0",
                  form.model === m.id ? "border-accent" : "border-border-2")}>
                  {form.model === m.id && <div className="w-2 h-2 rounded-full bg-accent" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-txt">{m.name}</span>
                    <span className="text-[10px] bg-bg-3 text-txt-2 px-2 py-0.5 rounded-full font-semibold">{m.tag}</span>
                    {m.acc !== "—" && <span className="ml-auto text-xs text-green-400 font-bold">{m.acc}</span>}
                  </div>
                  <p className="text-xs text-txt-2">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <h3 className="section-title">Scan Schedule</h3>
            {SCHEDULES.map((s) => (
              <div key={s.id}
                className={cn("flex items-start gap-3 p-3.5 border rounded-lg cursor-pointer transition-all",
                  form.schedule === s.id ? "border-accent bg-accent/5" : "border-border hover:border-border-2")}
                onClick={() => setForm({ ...form, schedule: s.id })}>
                <div className={cn("w-4 h-4 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0",
                  form.schedule === s.id ? "border-accent" : "border-border-2")}>
                  {form.schedule === s.id && <div className="w-2 h-2 rounded-full bg-accent" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-txt mb-0.5">{s.label}</p>
                  <p className="text-xs text-txt-2">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h3 className="section-title">Review & Launch</h3>
            {[
              { label: "Scan Name", value: form.name },
              { label: "Branch", value: form.branch },
              { label: "Analysis Types", value: form.analyses.join(", ").toUpperCase() },
              { label: "ML Model", value: ML_MODELS.find((m) => m.id === form.model)?.name ?? form.model },
              { label: "Schedule", value: SCHEDULES.find((s) => s.id === form.schedule)?.label ?? form.schedule },
              { label: "Est. Duration", value: "3–5 minutes" },
            ].map((r, i) => (
              <div key={i} className="flex justify-between py-2.5 border-b border-border text-sm">
                <span className="text-txt-2">{r.label}</span>
                <span className="font-semibold text-txt">{r.value}</span>
              </div>
            ))}
            <div className="mt-4 p-3 bg-accent/5 border border-accent/20 rounded-lg text-xs text-txt-2">
              ✓ Ready to launch. All configurations validated.
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
          <button className="btn-secondary" onClick={() => router.push("/scans")}>
            <X size={14} /> Cancel
          </button>
          <div className="flex gap-3">
            {step > 0 && <button className="btn-secondary" onClick={() => setStep((s) => s - 1)}>← Back</button>}
            {step < 4 && <button className="btn-primary" onClick={() => setStep((s) => s + 1)}>Next →</button>}
            {step === 4 && (
              <button className="btn-primary" onClick={launch} disabled={loading}>
                <Zap size={14} /> {loading ? "Launching…" : "Launch Scan"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
