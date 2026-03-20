"use client";
import { useState } from "react";
import { Plus, UserMinus } from "lucide-react";
import { cn, timeAgo } from "@/lib/utils";
import { toast } from "sonner";

interface Member { userId: string; name: string | null; email: string; role: string; joinedAt: number | null; }

const ROLES = ["Admin", "Analyst", "Viewer", "Consumer"];
const ROLE_PERMS: Record<string, string[]> = {
  Admin: ["Full access", "Manage members", "Start scans", "Delete space"],
  Analyst: ["Start scans", "View results", "Manage findings"],
  Viewer: ["View scans", "View findings", "Export reports"],
  Consumer: ["View reports", "Export PDF"],
};

export function MembersClient({ spaceId, spaceName, members: init, currentUserId }: { spaceId: string; spaceName: string; members: Member[]; currentUserId: string }) {
  const [members, setMembers] = useState(init);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Analyst");
  const [inviting, setInviting] = useState(false);

  async function invite() {
    if (!inviteEmail.trim()) { toast.error("Email required"); return; }
    setInviting(true);
    await new Promise((r) => setTimeout(r, 600));
    toast.success(`Invite sent to ${inviteEmail}`);
    setInviteEmail(""); setInviting(false); setShowInvite(false);
  }

  function initials(name: string | null, email: string) {
    return (name ?? email).slice(0, 2).toUpperCase();
  }

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Members</h1>
          <p className="text-sm text-txt-2 mt-1">{spaceName} · {members.length} members</p>
        </div>
        <button className="btn-primary" onClick={() => setShowInvite(!showInvite)}><Plus size={14} /> Invite Member</button>
      </div>

      {/* Invite panel */}
      {showInvite && (
        <div className="card-base p-5 border-accent/30 animate-fade-in">
          <h3 className="section-title text-sm mb-4">Invite Team Member</h3>
          <div className="grid grid-cols-3 gap-3 items-end">
            <div className="col-span-2">
              <label className="form-label">Email Address</label>
              <input className="input-base w-full" type="email" placeholder="colleague@company.com"
                value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
            </div>
            <div>
              <label className="form-label">Role</label>
              <select className="input-base w-full" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3 mt-4 mb-4">
            {ROLES.map((role) => (
              <div key={role} className={cn("p-3 rounded-lg border text-xs", role === inviteRole ? "border-accent bg-accent/5" : "border-border bg-bg-2")}>
                <p className={cn("font-bold mb-1.5 badge", `badge-${role}`)}>{role}</p>
                {ROLE_PERMS[role].map((p) => <p key={p} className="text-txt-3 mt-0.5">· {p}</p>)}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={() => setShowInvite(false)}>Cancel</button>
            <button className="btn-primary" onClick={invite} disabled={inviting}>{inviting ? "Sending…" : "Send Invite"}</button>
          </div>
        </div>
      )}

      {/* Members table */}
      <div className="card-base overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>{["Member","Role","Joined","Actions"].map((h) => <th key={h} className="table-th">{h}</th>)}</tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.userId} className="table-row">
                <td className="table-td">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-2 to-accent flex items-center justify-center text-[11px] font-bold text-bg-0">
                      {initials(m.name, m.email)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{m.name}</p>
                      <p className="text-xs text-txt-2">{m.email}</p>
                    </div>
                  </div>
                </td>
                <td className="table-td"><span className={cn("badge", `badge-${m.role}`)}>{m.role}</span></td>
                <td className="table-td text-txt-2 text-xs">{timeAgo(m.joinedAt)}</td>
                <td className="table-td">
                  <div className="flex gap-2">
                    <select className="input-base py-1 text-xs" defaultValue={m.role}
                      onChange={(e) => toast.success(`Role updated to ${e.target.value}`)}>
                      {ROLES.map((r) => <option key={r}>{r}</option>)}
                    </select>
                    {m.userId !== currentUserId && (
                      <button className="btn-danger py-1 px-2 text-xs"
                        onClick={() => { setMembers((ms) => ms.filter((x) => x.userId !== m.userId)); toast.success("Member removed"); }}>
                        <UserMinus size={12} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
