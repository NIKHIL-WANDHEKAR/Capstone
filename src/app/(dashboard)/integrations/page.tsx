"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const ALL_INTEGRATIONS = [
  { id: "github", name: "GitHub", cat: "Version Control", emoji: "🐙", desc: "Connect repositories and trigger scans on push/PR events.", installed: true },
  { id: "gitlab", name: "GitLab", cat: "Version Control", emoji: "🦊", desc: "Full GitLab CI/CD pipeline integration.", installed: false },
  { id: "jira", name: "Jira", cat: "Issue Tracking", emoji: "🔵", desc: "Auto-create tickets from findings with severity mapping.", installed: true },
  { id: "slack", name: "Slack", cat: "Communication", emoji: "💬", desc: "Real-time alerts and scan summaries in your channels.", installed: true },
  { id: "github_actions", name: "GitHub Actions", cat: "CI/CD", emoji: "⚙️", desc: "Block PRs on critical findings. Native Actions support.", installed: false },
  { id: "snyk", name: "Snyk", cat: "Security", emoji: "🛡️", desc: "Combine SAST results with Snyk dependency scanning.", installed: false },
  { id: "linear", name: "Linear", cat: "Issue Tracking", emoji: "📐", desc: "Streamlined issue creation for engineering teams.", installed: false },
  { id: "teams", name: "Microsoft Teams", cat: "Communication", emoji: "🟦", desc: "Scan notifications and reports in Teams channels.", installed: false },
  { id: "jenkins", name: "Jenkins", cat: "CI/CD", emoji: "🏗️", desc: "Jenkins pipeline plugin for automated scanning.", installed: false },
  { id: "defectdojo", name: "DefectDojo", cat: "Security", emoji: "🔍", desc: "Bidirectional sync with DefectDojo vulnerability management.", installed: false },
  { id: "azure", name: "Azure DevOps", cat: "Version Control", emoji: "☁️", desc: "Connect Azure repos and pipelines for automated scanning.", installed: false },
  { id: "asana", name: "Asana", cat: "Issue Tracking", emoji: "🌸", desc: "Create and track remediation tasks in Asana projects.", installed: false },
];

const CATS = ["All", "Version Control", "Issue Tracking", "Communication", "CI/CD", "Security"];

export default function IntegrationsPage() {
  const [installed, setInstalled] = useState(new Set(ALL_INTEGRATIONS.filter((i) => i.installed).map((i) => i.id)));
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = ALL_INTEGRATIONS.filter((i) => {
    const mCat = filter === "All" || i.cat === filter;
    const mSearch = i.name.toLowerCase().includes(search.toLowerCase());
    return mCat && mSearch;
  });

  function toggle(id: string) {
    setInstalled((prev) => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); toast.success("Integration disconnected"); }
      else { next.add(id); toast.success("Integration connected!"); }
      return next;
    });
  }

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Integration Marketplace</h1>
          <p className="text-sm text-txt-2 mt-1">{installed.size} connected · {ALL_INTEGRATIONS.length} available</p>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <input className="input-base max-w-xs" placeholder="Search integrations…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="flex gap-1 bg-bg-2 p-1 rounded-lg">
          {CATS.map((c) => (
            <button key={c} onClick={() => setFilter(c)}
              className={cn("px-3 py-1 rounded text-xs font-semibold transition-colors",
                filter === c ? "bg-bg-3 text-txt" : "text-txt-2 hover:text-txt")}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {filtered.map((intg) => (
          <div key={intg.id}
            className={cn("card-base p-5 flex flex-col gap-3 transition-colors",
              installed.has(intg.id) ? "border-green-500/25" : "hover:border-border-2")}>
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-xl bg-bg-2 flex items-center justify-center text-2xl">{intg.emoji}</div>
              {installed.has(intg.id) && (
                <span className="text-[10px] text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full font-semibold">✓ Connected</span>
              )}
            </div>
            <div>
              <p className="text-[10px] font-bold text-txt-3 uppercase tracking-wider mb-0.5">{intg.cat}</p>
              <p className="font-display font-bold text-[14px]">{intg.name}</p>
              <p className="text-xs text-txt-2 mt-1 leading-relaxed">{intg.desc}</p>
            </div>
            <div className="flex gap-2 mt-auto">
              {installed.has(intg.id) ? (
                <>
                  <button className="btn-secondary text-xs py-1.5 flex-1 justify-center">Configure</button>
                  <button className="btn-danger text-xs py-1.5 flex-1 justify-center" onClick={() => toggle(intg.id)}>Disconnect</button>
                </>
              ) : (
                <button className="btn-primary text-xs py-1.5 flex-1 justify-center" onClick={() => toggle(intg.id)}>+ Install</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
