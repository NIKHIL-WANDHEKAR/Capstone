"use client";
import { useState } from "react";
import { Plus, X, Download, Eye, Clock, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const TEMPLATES = [
  { id: "executive", name: "Executive Summary", desc: "High-level overview for stakeholders. Covers risk posture, critical findings, and remediation status.", icon: "📊" },
  { id: "technical", name: "Technical Deep Dive", desc: "Full findings list with code snippets, CVSS scores, and remediation steps for engineering teams.", icon: "🔧" },
  { id: "compliance", name: "Compliance Report", desc: "OWASP Top 10 and CWE mapping for compliance audits. Includes remediation timelines.", icon: "✅" },
];

const COMPONENTS = [
  "Executive Summary", "Vulnerability Statistics", "Severity Chart", "Findings Over Time",
  "Top Issue Types", "Open Findings Table", "Remediation Progress", "Code Coverage",
  "OWASP Top 10 Mapping", "Language Distribution",
];

const SAVED = [
  { id: "1", name: "Q1 2026 Security Report", template: "Executive Summary", created: "Mar 15", status: "ready" },
  { id: "2", name: "API Gateway Audit", template: "Technical Deep Dive", created: "Mar 10", status: "ready" },
  { id: "3", name: "SOC 2 Compliance", template: "Compliance Report", created: "Feb 28", status: "scheduled" },
];

export default function ReportsPage() {
  const [tab, setTab] = useState("templates");
  const [blocks, setBlocks] = useState(["Executive Summary", "Severity Chart", "Open Findings Table"]);
  const [reportName, setReportName] = useState("New Security Report");
  const [schedule, setSchedule] = useState("weekly");
  const [recipients, setRecipients] = useState("");

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="text-sm text-txt-2 mt-1">Build, schedule, and export security reports</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary"><Download size={14} /> Export PDF</button>
          <button className="btn-primary" onClick={() => setTab("builder")}><Plus size={14} /> New Report</button>
        </div>
      </div>

      <div className="flex gap-1 bg-bg-2 p-1 rounded-lg w-fit">
        {["templates", "builder", "scheduled"].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={cn("px-4 py-1.5 rounded text-sm font-semibold capitalize transition-colors",
              tab === t ? "bg-bg-3 text-txt" : "text-txt-2 hover:text-txt")}>
            {t}
          </button>
        ))}
      </div>

      {/* Templates tab */}
      {tab === "templates" && (
        <div className="animate-fade-in space-y-4">
          {/* Saved reports */}
          <div className="card-base overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="section-title text-sm">Saved Reports</h3>
            </div>
            <table className="w-full">
              <thead>
                <tr>{["Report","Template","Created","Status","Actions"].map((h) => <th key={h} className="table-th">{h}</th>)}</tr>
              </thead>
              <tbody>
                {SAVED.map((r) => (
                  <tr key={r.id} className="table-row">
                    <td className="table-td font-semibold">{r.name}</td>
                    <td className="table-td text-txt-2 text-xs">{r.template}</td>
                    <td className="table-td text-txt-2 text-xs">{r.created}</td>
                    <td className="table-td">
                      <span className={cn("badge", r.status === "ready" ? "badge-completed" : "badge-queued")}>
                        {r.status === "ready" ? "✓ Ready" : "⏰ Scheduled"}
                      </span>
                    </td>
                    <td className="table-td">
                      <div className="flex gap-2">
                        <button className="btn-ghost py-1 px-2 text-xs"><Eye size={12} /> View</button>
                        <button className="btn-ghost py-1 px-2 text-xs"><Download size={12} /> PDF</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Template gallery */}
          <h3 className="section-title text-sm mt-2">Template Gallery</h3>
          <div className="grid grid-cols-3 gap-4">
            {TEMPLATES.map((t) => (
              <div key={t.id} className="card-base p-5 hover:border-border-2 transition-colors">
                <div className="text-3xl mb-3">{t.icon}</div>
                <h4 className="font-display font-bold text-sm mb-1">{t.name}</h4>
                <p className="text-xs text-txt-2 leading-relaxed mb-4">{t.desc}</p>
                <button className="btn-secondary text-xs py-1.5 w-full justify-center"
                  onClick={() => { setTab("builder"); toast.success(`Template loaded: ${t.name}`); }}>
                  Use Template
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Builder tab */}
      {tab === "builder" && (
        <div className="animate-fade-in">
          <div className="grid grid-cols-3 gap-4">
            {/* Component palette */}
            <div className="space-y-3">
              <div className="card-base p-4">
                <h3 className="section-title text-sm mb-3">Report Details</h3>
                <div className="mb-3">
                  <label className="form-label">Report Name</label>
                  <input className="input-base w-full" value={reportName} onChange={(e) => setReportName(e.target.value)} />
                </div>
                <div>
                  <label className="form-label">Template</label>
                  <select className="input-base w-full">
                    {TEMPLATES.map((t) => <option key={t.id}>{t.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="card-base p-4">
                <h3 className="section-title text-sm mb-3">Add Components</h3>
                <p className="text-xs text-txt-3 mb-3">Click to add to report</p>
                <div className="space-y-1.5">
                  {COMPONENTS.map((c) => (
                    <button key={c}
                      className="w-full flex items-center justify-between px-3 py-2 bg-bg-2 border border-border hover:border-accent/40 rounded-md text-xs text-txt-2 hover:text-txt transition-colors"
                      onClick={() => { if (!blocks.includes(c)) setBlocks((b) => [...b, c]); else toast.info("Already added"); }}>
                      <span>{c}</span><Plus size={11} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Export options */}
              <div className="card-base p-4">
                <h3 className="section-title text-sm mb-3">Export As</h3>
                {["PDF Report", "HTML (Interactive)", "JSON Data", "CSV Export", "JIRA Tickets"].map((e) => (
                  <button key={e}
                    className="w-full flex items-center justify-between py-2.5 border-b border-border last:border-0 text-sm hover:text-accent transition-colors"
                    onClick={() => toast.success(`Exporting as ${e}…`)}>
                    <span>{e}</span><Download size={12} className="text-txt-3" />
                  </button>
                ))}
              </div>
            </div>

            {/* Report canvas */}
            <div className="col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="section-title text-sm">Report Canvas</h3>
                <div className="flex gap-2">
                  <button className="btn-secondary text-xs py-1.5"><Eye size={12} /> Preview</button>
                  <button className="btn-primary text-xs py-1.5" onClick={() => toast.success("Report saved!")}>
                    <Download size={12} /> Generate
                  </button>
                </div>
              </div>
              <div className="bg-bg-0 border border-dashed border-border-2 rounded-lg min-h-[420px] p-5">
                {blocks.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-64 text-txt-3">
                    <FileText size={36} className="mb-3 opacity-40" />
                    <p className="text-sm">Click components to add them to your report</p>
                  </div>
                )}
                {blocks.map((b, i) => (
                  <div key={i} className="bg-bg-2 border border-border rounded-lg p-4 mb-3 cursor-grab hover:border-accent/30 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-txt">{b}</span>
                      <div className="flex gap-1">
                        <button className="btn-ghost py-0.5 px-2 text-xs"
                          onClick={() => setBlocks((bl) => { const a = [...bl]; [a[i-1], a[i]] = [a[i], a[i-1]]; return a; })} disabled={i===0}>↑</button>
                        <button className="btn-ghost py-0.5 px-2 text-xs"
                          onClick={() => setBlocks((bl) => { const a = [...bl]; [a[i+1], a[i]] = [a[i], a[i+1]]; return a; })} disabled={i===blocks.length-1}>↓</button>
                        <button className="btn-ghost py-0.5 px-2 text-xs" onClick={() => setBlocks((bl) => bl.filter((_, j) => j !== i))}>
                          <X size={11} />
                        </button>
                      </div>
                    </div>
                    <div className="h-10 bg-bg-3 rounded flex items-center justify-center">
                      <span className="text-xs text-txt-3">[{b} Preview]</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scheduled tab */}
      {tab === "scheduled" && (
        <div className="animate-fade-in space-y-4">
          <div className="card-base p-5">
            <h3 className="section-title text-sm mb-4">Schedule a Report</h3>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="form-label">Report</label>
                <select className="input-base w-full">
                  {SAVED.map((r) => <option key={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Frequency</label>
                <select className="input-base w-full" value={schedule} onChange={(e) => setSchedule(e.target.value)}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="on_scan">On Scan Complete</option>
                </select>
              </div>
              <div>
                <label className="form-label">Recipients</label>
                <input className="input-base w-full" placeholder="email@company.com" value={recipients} onChange={(e) => setRecipients(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="form-label">Delivery Channel</label>
                <select className="input-base w-full">
                  <option>Email</option><option>Slack</option><option>Microsoft Teams</option>
                </select>
              </div>
              <div>
                <label className="form-label">Format</label>
                <select className="input-base w-full">
                  <option>PDF</option><option>HTML</option><option>JSON</option>
                </select>
              </div>
              <div className="flex items-end">
                <button className="btn-primary w-full justify-center" onClick={() => toast.success("Schedule saved!")}>
                  <Clock size={13} /> Save Schedule
                </button>
              </div>
            </div>
          </div>

          <div className="card-base overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="section-title text-sm">Active Schedules</h3>
            </div>
            <table className="w-full">
              <thead>
                <tr>{["Report","Frequency","Recipients","Next Run","Actions"].map((h) => <th key={h} className="table-th">{h}</th>)}</tr>
              </thead>
              <tbody>
                {[
                  { report: "Q1 2026 Security Report", freq: "Weekly", recip: "team@acme.com", next: "Mar 24" },
                  { report: "SOC 2 Compliance", freq: "Monthly", recip: "ciso@acme.com", next: "Apr 1" },
                ].map((s, i) => (
                  <tr key={i} className="table-row">
                    <td className="table-td font-semibold text-sm">{s.report}</td>
                    <td className="table-td text-txt-2 text-xs">{s.freq}</td>
                    <td className="table-td text-txt-2 text-xs">{s.recip}</td>
                    <td className="table-td text-accent text-xs font-mono">{s.next}</td>
                    <td className="table-td">
                      <button className="btn-danger py-1 px-2 text-xs" onClick={() => toast.success("Schedule removed")}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
