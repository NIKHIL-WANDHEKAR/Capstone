import { auth } from "@/lib/auth";
import db from "@/db";
import { spaces, spaceMembers, scans, findings } from "@/db/schema";
import { eq, count, desc } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Settings, Users, Activity, Shield, Plus } from "lucide-react";
import { timeAgo, cn, capitalize } from "@/lib/utils";

export default async function SpaceDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const space = await db.select().from(spaces).where(eq(spaces.id, params.id)).get();
  if (!space) notFound();

  const membership = await db.select().from(spaceMembers)
    .where(eq(spaceMembers.spaceId, params.id)).limit(20);

  const recentScans = await db.select().from(scans)
    .where(eq(scans.spaceId, params.id))
    .orderBy(desc(scans.createdAt)).limit(5);

  const allFindings = await db.select().from(findings)
    .where(eq(findings.spaceId, params.id)).limit(100);

  const critical = allFindings.filter(f => f.severity === "critical").length;
  const high = allFindings.filter(f => f.severity === "high").length;
  const open = allFindings.filter(f => f.status === "open").length;

  return (
    <div className="page-container">
      <div>
        <div className="flex items-center gap-2 text-xs text-txt-3 mb-2">
          <Link href="/spaces" className="hover:text-accent transition-colors flex items-center gap-1">
            <ArrowLeft size={11} /> Spaces
          </Link>
          <span>›</span><span>{space.name}</span>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="page-title">{space.name}</h1>
            <p className="text-sm text-txt-2 mt-1">{space.description}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/members" className="btn-secondary text-sm"><Users size={14} /> Manage Members</Link>
            <Link href="/scans/new" className="btn-primary text-sm"><Plus size={14} /> New Scan</Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Scans", value: recentScans.length, color: "border-t-accent" },
          { label: "Critical Findings", value: critical, color: "border-t-red-500" },
          { label: "High Findings", value: high, color: "border-t-amber-500" },
          { label: "Active Members", value: membership.length, color: "border-t-green-500" },
        ].map((s) => (
          <div key={s.label} className={cn("kpi-card border-t-2", s.color)}>
            <p className="text-xs text-txt-2 mb-2">{s.label}</p>
            <p className="font-display text-3xl font-extrabold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "New Scan", icon: Activity, href: "/scans/new", color: "hover:border-accent" },
          { label: "View Reports", icon: Shield, href: "/reports", color: "hover:border-violet-500" },
          { label: "Manage Members", icon: Users, href: "/members", color: "hover:border-green-500" },
          { label: "Settings", icon: Settings, href: "/settings", color: "hover:border-amber-500" },
        ].map((a) => (
          <Link key={a.label} href={a.href}
            className={cn("card-base p-4 flex items-center gap-3 transition-colors cursor-pointer", a.color)}>
            <a.icon size={18} className="text-txt-3" />
            <span className="text-sm font-semibold">{a.label}</span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Recent scans */}
        <div className="card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-sm">Recent Scans</h3>
            <Link href="/scans" className="text-xs text-accent hover:underline">View all</Link>
          </div>
          {recentScans.length === 0 && <p className="text-sm text-txt-3 py-4">No scans yet.</p>}
          {recentScans.map((s) => (
            <Link key={s.id} href={`/scans/${s.id}`}
              className="flex items-center gap-3 py-2.5 border-b border-border last:border-0 hover:text-accent transition-colors">
              <span className={cn("badge", `badge-${s.status}`)}>{capitalize(s.status ?? "")}</span>
              <span className="flex-1 text-sm truncate">{s.name}</span>
              <span className="text-xs text-txt-3">{timeAgo(s.createdAt)}</span>
            </Link>
          ))}
        </div>

        {/* Members list */}
        <div className="card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-sm">Members ({membership.length})</h3>
            <Link href="/members" className="text-xs text-accent hover:underline">Manage</Link>
          </div>
          {membership.map((m, i) => (
            <div key={i} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-2 to-accent flex items-center justify-center text-[10px] font-bold text-bg-0">
                {m.userId.slice(0, 2).toUpperCase()}
              </div>
              <span className="flex-1 text-sm text-txt-2 font-mono text-xs">{m.userId.slice(0, 12)}…</span>
              <span className={cn("badge", `badge-${m.role}`)}>{m.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
