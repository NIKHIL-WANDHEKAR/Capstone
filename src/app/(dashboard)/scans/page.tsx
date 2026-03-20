import { auth } from "@/lib/auth";
import db from "@/db";
import { scans, spaces, spaceMembers, repositories } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ScansClient } from "./scans-client";

export const metadata = { title: "Scan History" };

export default async function ScansPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const userSpaces = await db
    .select({ spaceId: spaceMembers.spaceId })
    .from(spaceMembers)
    .where(eq(spaceMembers.userId, session.user.id));

  const spaceIds = userSpaces.map((s) => s.spaceId);

  const allScans = spaceIds.length > 0
    ? await db
        .select({ scan: scans, repo: repositories })
        .from(scans)
        .leftJoin(repositories, eq(scans.repoId, repositories.id))
        .orderBy(desc(scans.createdAt))
        .limit(50)
    : [];

  return <ScansClient scans={allScans.map((s) => ({ ...s.scan, repoName: s.repo?.fullName ?? null }))} />;
}
