"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, ExternalLink, Send, Bot, ChevronRight } from "lucide-react";
import { cn, capitalize, timeAgo, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import type { Finding, FindingComment } from "@/db/schema";

type CommentWithUser = FindingComment & { userName: string };

interface Props {
  finding: Finding;
  comments: CommentWithUser[];
  similar: Finding[];
  currentUserId: string;
}

const CODE_LINES = [
  { n: 138, code: "def get_user_transactions(self, user_id):", highlight: false },
  { n: 139, code: '    # Fetch all transactions for user', highlight: false, cm: true },
  { n: 140, code: "    conn = get_db_connection()", highlight: false },
  { n: 141, code: "    cursor = conn.cursor()", highlight: false },
  { n: 142, code: '    query = "SELECT * FROM transactions WHERE user_id = " + user_id', highlight: true },
  { n: 143, code: "    cursor.execute(query)  # ⚠ SQL Injection", highlight: true },
  { n: 144, code: "    return cursor.fetchall()", highlight: false },
];

export function FindingDetailClient({ finding, comments, similar, currentUserId }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(finding.status ?? "open");
  const [comment, setComment] = useState("");
  const [localComments, setLocalComments] = useState(comments);
  const [aiMode, setAiMode] = useState<null | "explain" | "fix">(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiText, setAiText] = useState("");
  const [activeTab, setActiveTab] = useState<"desc" | "remediation" | "ai">("desc");

  async function updateStatus(newStatus: string) {
    setStatus(newStatus as Finding["status"]);
    await fetch(`/api/findings/${finding.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    toast.success("Status updated");
  }

  async function addComment() {
    if (!comment.trim()) return;
    const res = await fetch(`/api/findings/${finding.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: comment }),
    });
    if (res.ok) {
      const data = await res.json();
      setLocalComments((c) => [...c, { ...data, userName: "You" }]);
      setComment("");
      toast.success("Comment added");
    }
  }

  async function askAI(mode: "explain" | "fix") {
    setAiMode(mode);
    setAiLoading(true);
    setAiText("");
    setActiveTab("ai");
    try {
      const res = await fetch("/api/ai/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ findingId: finding.id, mode }),
      });
      const data = await res.json();
      setAiText(data.explanation ?? "Analysis complete.");
    } finally {
      setAiLoading(false);
    }
  }

  const codeSnippet = finding.codeSnippet ?? CODE_LINES.map((l) => l.code).join("\n");

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-txt-3 mb-1.5">
            <button onClick={() => router.back()} className="hover:text-accent transition-colors">← Findings</button>
            <ChevronRight size={10} />
            <span className="font-mono text-accent">{finding.id.slice(0, 8)}</span>
          </div>
          <h1 className="font-display font-bold text-xl text-txt">{finding.title}</h1>
          <div className="flex gap-2 mt-2">
            <span className={cn("badge", `badge-${finding.severity}`)}>{capitalize(finding.severity ?? "medium")}</span>
            {finding.type && <span className="badge badge-info">{finding.type}</span>}
            {finding.cwe && <span className="badge badge-info">{finding.cwe}</span>}
            {finding.owasp && <span className="badge badge-info">{finding.owasp}</span>}
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <select className="input-base py-1.5 text-xs" value={status} onChange={(e) => updateStatus(e.target.value)}>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="fixed">Fixed</option>
            <option value="false_positive">False Positive</option>
          </select>
          <button className="btn-secondary text-xs py-1.5"><ExternalLink size={13} /> JIRA</button>
        </div>
      </div>

      {/* 3-column layout */}
      <div className="grid grid-cols-3 gap-4 items-start">
        {/* Left: Description */}
        <div className="space-y-4">
          <div className="card-base p-5">
            <div className="flex gap-1 bg-bg-2 p-1 rounded-lg mb-4">
              {(["desc", "remediation", "ai"] as const).map((t) => (
                <button key={t} onClick={() => setActiveTab(t)}
                  className={cn("flex-1 py-1.5 rounded text-xs font-semibold capitalize transition-colors",
                    activeTab === t ? "bg-bg-3 text-txt" : "text-txt-2 hover:text-txt")}>
                  {t === "ai" ? "🤖 AI" : t === "desc" ? "Description" : "Remediation"}
                </button>
              ))}
            </div>

            {activeTab === "desc" && (
              <div className="animate-fade-in space-y-3">
                <p className="text-sm text-txt-2 leading-relaxed">{finding.description}</p>
                {finding.cvssScore && (
                  <div className="p-3 bg-red-500/8 border border-red-500/20 rounded-lg">
                    <p className="text-xs font-bold text-red-400 mb-1">Impact Assessment</p>
                    <p className="text-xs text-txt-2">CVSS Score: <span className="font-bold text-red-400">{finding.cvssScore} Critical</span></p>
                  </div>
                )}
              </div>
            )}
            {activeTab === "remediation" && (
              <div className="animate-fade-in">
                <p className="text-sm text-txt-2 leading-relaxed">{finding.remediation ?? "No remediation guidance available."}</p>
              </div>
            )}
            {activeTab === "ai" && (
              <div className="animate-fade-in space-y-3">
                <div className="flex gap-2">
                  <button className="btn-secondary text-xs py-1.5 flex-1" onClick={() => askAI("explain")}>
                    <Bot size={12} /> Explain Vulnerability
                  </button>
                  <button className="btn-secondary text-xs py-1.5 flex-1" onClick={() => askAI("fix")}>
                    <Bot size={12} /> Suggest Fix
                  </button>
                </div>
                {aiLoading && (
                  <div className="p-3 bg-violet-500/8 border border-violet-500/20 rounded-lg text-xs text-txt-2">
                    <span className="animate-pulse">🤖 Analyzing with AI…</span>
                  </div>
                )}
                {aiText && (
                  <div className="p-3 bg-violet-500/8 border border-violet-500/20 rounded-lg text-xs text-txt-2 leading-relaxed whitespace-pre-wrap">
                    {aiText}
                  </div>
                )}
                {!aiLoading && !aiText && (
                  <p className="text-xs text-txt-3 text-center py-4">Click a button above to get AI analysis.</p>
                )}
              </div>
            )}
          </div>

          {/* Similar findings */}
          <div className="card-base p-5">
            <h3 className="section-title text-sm mb-3">Similar Findings</h3>
            {similar.length === 0 && <p className="text-xs text-txt-3">No similar findings.</p>}
            {similar.map((f) => (
              <a key={f.id} href={`/findings/${f.id}`}
                className="flex items-center gap-2 py-2.5 border-b border-border last:border-0 hover:text-accent transition-colors">
                <span className={cn("badge text-[10px]", `badge-${f.severity}`)}>{capitalize(f.severity ?? "")}</span>
                <span className="text-xs flex-1 truncate">{f.title}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Middle: Code */}
        <div className="space-y-4">
          <div className="card-base overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-bg-2 border-b border-border">
              <span className="font-mono text-xs text-txt-2">{finding.filePath ?? "unknown"}</span>
              <div className="flex gap-2">
                <button className="btn-ghost py-1 px-2 text-xs" onClick={() => { navigator.clipboard.writeText(codeSnippet); toast.success("Copied!"); }}>
                  <Copy size={11} /> Copy
                </button>
                <button className="btn-ghost py-1 px-2 text-xs"><ExternalLink size={11} /> View File</button>
              </div>
            </div>
            <div className="bg-bg-0 p-4 overflow-x-auto">
              {CODE_LINES.map((l, i) => (
                <div key={i} className={cn("flex gap-3 font-mono text-xs leading-7",
                  l.highlight ? "bg-amber-500/8 -mx-4 px-4 border-l-2 border-amber-500" : "")}>
                  <span className="text-txt-3 w-6 text-right flex-shrink-0 select-none">{l.n}</span>
                  <span className={cn(l.cm ? "text-green-700" : l.highlight ? "text-amber-200" : "text-txt-2")}>{l.code}</span>
                </div>
              ))}
            </div>
          </div>

          {/* External refs */}
          <div className="card-base p-5">
            <h3 className="section-title text-sm mb-3">External References</h3>
            {[
              { label: finding.cwe ?? "CWE", href: `https://cwe.mitre.org/data/definitions/${finding.cwe?.replace("CWE-","")}.html`, color: "text-red-400" },
              { label: finding.owasp ?? "OWASP", href: "https://owasp.org/Top10/", color: "text-amber-400" },
              { label: "NIST NVD", href: "https://nvd.nist.gov/", color: "text-accent" },
            ].filter((r) => r.label).map((r, i) => (
              <a key={i} href={r.href} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 py-2.5 border-b border-border last:border-0 hover:bg-bg-2 transition-colors -mx-5 px-5">
                <span className={cn("text-[10px] font-bold px-2 py-0.5 bg-bg-3 rounded-full", r.color)}>{r.label}</span>
                <ExternalLink size={11} className="ml-auto text-txt-3" />
              </a>
            ))}
          </div>
        </div>

        {/* Right: Details + Activity */}
        <div className="space-y-4">
          <div className="card-base p-5">
            <h3 className="section-title text-sm mb-3">Finding Details</h3>
            {[
              { label: "Status", value: <span className={cn("badge", `badge-${status}`)}>{capitalize(status.replace("_"," "))}</span> },
              { label: "Severity", value: <span className={cn("badge", `badge-${finding.severity}`)}>{capitalize(finding.severity ?? "")}</span> },
              { label: "CVSS Score", value: <span className="font-bold text-red-400">{finding.cvssScore ?? "—"}</span> },
              { label: "Line", value: finding.lineStart ? `${finding.lineStart}${finding.lineEnd ? `–${finding.lineEnd}` : ""}` : "—" },
              { label: "Detected", value: formatDate(finding.createdAt) },
              { label: "Last Updated", value: timeAgo(finding.updatedAt) },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0 text-sm">
                <span className="text-txt-2">{r.label}</span>
                <span>{r.value}</span>
              </div>
            ))}
          </div>

          {/* Activity */}
          <div className="card-base p-5">
            <h3 className="section-title text-sm mb-3">Activity</h3>
            <div className="space-y-3 mb-4">
              {localComments.length === 0 && <p className="text-xs text-txt-3">No comments yet.</p>}
              {localComments.map((c) => (
                <div key={c.id} className="flex gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-accent-2 to-accent flex items-center justify-center text-[9px] font-bold text-bg-0 flex-shrink-0">
                    {c.userName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-txt">{c.userName}</p>
                    <p className="text-xs text-txt-2 mt-0.5">{c.content}</p>
                    <p className="text-[10px] text-txt-3 mt-1">{timeAgo(c.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input className="input-base flex-1 text-xs py-1.5" placeholder="Add a comment…"
                value={comment} onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addComment()} />
              <button className="btn-primary py-1.5 px-3" onClick={addComment}><Send size={12} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
