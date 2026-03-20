import { auth } from "@/lib/auth";
import db from "@/db";
import { scans, findings, spaces, spaceMembers } from "@/db/schema";
import { eq, count, and, gte, desc } from "drizzle-orm";
import { DashboardClient } from "./dashboard-client";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

  // Get user's spaces
  const userSpaces = await db
    .select({ space: spaces })
    .from(spaceMembers)
    .innerJoin(spaces, eq(spaceMembers.spaceId, spaces.id))
    .where(eq(spaceMembers.userId, session.user.id));

  const spaceIds = userSpaces.map((s) => s.space.id);

  // Recent scans
  const recentScans = await db
    .select()
    .from(scans)
    .where(spaceIds.length > 0 ? eq(scans.spaceId, spaceIds[0]) : undefined)
    .orderBy(desc(scans.createdAt))
    .limit(5);

  // Recent findings
  const recentFindings = await db
    .select()
    .from(findings)
    .where(spaceIds.length > 0 ? eq(findings.spaceId, spaceIds[0]) : undefined)
    .orderBy(desc(findings.createdAt))
    .limit(10);

  // Stats
  const totalFindings = recentFindings.length;
  const criticalCount = recentFindings.filter((f) => f.severity === "critical").length;
  const openCount = recentFindings.filter((f) => f.status === "open").length;

  return (
    <DashboardClient
      spaces={userSpaces.map((s) => s.space)}
      recentScans={recentScans}
      recentFindings={recentFindings}
      stats={{ totalFindings, criticalCount, openCount, totalSpaces: spaceIds.length }}
    />
  );
}
