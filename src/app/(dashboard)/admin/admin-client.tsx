"use client";
import { useState } from "react";
import { cn, capitalize, timeAgo, formatDateTime } from "@/lib/utils";
import type { User, Space, AuditLog } from "@/db/schema";
import { toast } from "sonner";

interface Props {
  stats: { userCount: number; spaceCount: number; scanCount: number };
  users: User[];
  spaces: Space[];
  auditLogs: AuditLog[];
}

const TABS = ["overview", "users", "billing", "audit"];

export function AdminClient({ stats, users, spaces, auditLogs }: Props) {
  const [tab, setTab] = useState("overview");

  return (
    <div className="page-container">
      <div>
        <h1 className="page-title">Admin Console</h1>
        <p className="text-sm text-txt-2 mt-1">Tenant management and system analytics</p>
      </div>

      <div className="flex gap-1 bg-bg-2 p-1 rounded-lg w-fit">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={cn("px-4 py-1.5 rounded text-sm font-semibold capitalize transition-colors",
              tab === t ? "bg-bg-3 text-txt" : "text-txt-2 hover:text-txt")}>
            {t}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="animate-fade-in space-y-4">
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "Total Users", value: stats.userCount, color: "border-t-accent" },
              { label: "Active Spaces", value: stats.spaceCount, color: "border-t-violet-500" },
              { label: "Total Scans", value: stats.scanCount, color: "border-t-green-500" },
              { label: "Storage Used", value: "18.4 GB", color: "border-t-amber-500" },
            ].map((k) => (
              <div key={k.label} className={cn("kpi-card border-t-2", k.color)}>
                <p className="text-xs text-txt-2 mb-2">{k.label}</p>
                <p className="font-display text-3xl font-extrabold">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="card-base p-5">
              <h3 className="section-title text-sm mb-4">Resource Usage</h3>
              {[
                { label: "Scans", used: stats.scanCount, max: 500, color: "bg-accent" },
                { label: "Storage", used: 18, max: 50, color: "bg-violet-500" },
                { label: "API Calls", used: 24200, max: 100000, color: "bg-amber-500" },
                { label: "Members", used: stats.userCount, max: 50, color: "bg-green-500" },
              ].map((u) => (
                <div key={u.label} className="flex items-center gap-3 mb-3 last:mb-0">
                  <span className="text-xs text-txt-2 w-24 flex-shrink-0">{u.label}</span>
                  <div className="flex-1 h-1.5 bg-bg-3 rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all", u.color)}
                      style={{ width: `${Math.min(100, (u.used / u.max) * 100)}%` }} />
                  </div>
                  <span className="text-[11px] text-txt-3 w-24 text-right">{u.used.toLocaleString()} / {u.max.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="card-base p-5">
              <h3 className="section-title text-sm mb-4">Current Plan</h3>
              <div className="p-3.5 bg-gradient-to-r from-accent/8 to-violet-500/8 border border-accent/20 rounded-lg mb-4">
                <p className="font-display font-extrabold text-lg">Business Pro</p>
                <p className="text-sm text-txt-2 mt-0.5">₹45,000/month · Renews Apr 19, 2026</p>
              </div>
              {[
                { label: "Scans/month", val: "500" },
                { label: "Storage", val: "50 GB" },
                { label: "API Calls", val: "100K/month" },
                { label: "Seats", val: "50 users" },
              ].map((r) => (
                <div key={r.label} className="flex justify-between py-2 border-b border-border last:border-0 text-sm">
                  <span className="text-txt-2">{r.label}</span>
                  <span className="font-semibold">{r.val}</span>
                </div>
              ))}
              <button className="btn-secondary w-full mt-4 justify-center text-sm">Upgrade Plan</button>
            </div>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="card-base overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h3 className="section-title text-sm">All Users ({users.length})</h3>
            <button className="btn-primary text-xs py-1.5">+ Invite User</button>
          </div>
          <table className="w-full">
            <thead>
              <tr>
                {["User", "Role", "Status", "Created", "Actions"].map((h) => <th key={h} className="table-th">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="table-row">
                  <td className="table-td">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-2 to-accent flex items-center justify-center text-[10px] font-bold text-bg-0">
                        {(u.name ?? u.email).slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{u.name ?? "—"}</p>
                        <p className="text-xs text-txt-2">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <span className={cn("badge", u.role === "superadmin" ? "badge-Admin" : "badge-Analyst")}>{capitalize(u.role ?? "user")}</span>
                  </td>
                  <td className="table-td"><span className="text-xs text-green-400">● Active</span></td>
                  <td className="table-td text-txt-2 text-xs">{timeAgo(u.createdAt)}</td>
                  <td className="table-td">
                    <div className="flex gap-2">
                      <button className="btn-ghost text-xs py-1">Edit</button>
                      <button className="btn-danger text-xs py-1" onClick={() => toast.success("User disabled")}>Disable</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "billing" && (
        <div className="grid grid-cols-2 gap-4 animate-fade-in">
          <div className="card-base p-5">
            <h3 className="section-title text-sm mb-4">Invoice History</h3>
            {[
              { month: "Mar 2026", amount: "₹45,000", status: "Pending" },
              { month: "Feb 2026", amount: "₹45,000", status: "Paid" },
              { month: "Jan 2026", amount: "₹45,000", status: "Paid" },
              { month: "Dec 2025", amount: "₹38,000", status: "Paid" },
            ].map((inv, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-semibold">{inv.month}</p>
                  <p className="text-xs text-txt-3">Invoice #{1000 + i}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold">{inv.amount}</span>
                  <span className={cn("text-xs font-semibold", inv.status === "Paid" ? "text-green-400" : "text-amber-400")}>{inv.status}</span>
                  <button className="btn-ghost text-xs py-1">↓</button>
                </div>
              </div>
            ))}
          </div>
          <div className="card-base p-5">
            <h3 className="section-title text-sm mb-4">Payment Methods</h3>
            <div className="p-3 bg-bg-2 border border-border rounded-lg flex items-center gap-3 mb-3">
              <span className="text-xl">💳</span>
              <div>
                <p className="text-sm font-semibold">Visa ending in 4242</p>
                <p className="text-xs text-txt-3">Expires 12/2027</p>
              </div>
              <span className="ml-auto text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">Default</span>
            </div>
            <button className="btn-secondary text-xs py-1.5">+ Add Payment Method</button>
          </div>
        </div>
      )}

      {tab === "audit" && (
        <div className="card-base overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h3 className="section-title text-sm">Audit Logs</h3>
            <button className="btn-secondary text-xs py-1.5">↓ Export</button>
          </div>
          <table className="w-full">
            <thead>
              <tr>
                {["User", "Action", "Resource", "Timestamp", "IP"].map((h) => <th key={h} className="table-th">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {auditLogs.length === 0 && (
                <tr><td colSpan={5} className="table-td text-center py-8 text-txt-3">No audit logs yet.</td></tr>
              )}
              {auditLogs.map((log) => (
                <tr key={log.id} className="table-row">
                  <td className="table-td font-mono text-xs text-accent">{log.userId?.slice(0, 8) ?? "system"}</td>
                  <td className="table-td text-sm">{log.action}</td>
                  <td className="table-td text-txt-2 text-xs max-w-[200px] truncate">{log.resource ?? "—"}</td>
                  <td className="table-td font-mono text-xs text-txt-2">{formatDateTime(log.createdAt)}</td>
                  <td className="table-td font-mono text-xs text-txt-3">{log.ipAddress ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
