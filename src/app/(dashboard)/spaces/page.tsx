import { auth } from "@/lib/auth";
import db from "@/db";
import { spaces, spaceMembers, scans, findings } from "@/db/schema";
import { eq, count, desc } from "drizzle-orm";
import { SpacesClient } from "./spaces-client";

export const metadata = { title: "Spaces" };

export default async function SpacesPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const userSpaces = await db
    .select({ space: spaces, role: spaceMembers.role })
    .from(spaceMembers)
    .innerJoin(spaces, eq(spaceMembers.spaceId, spaces.id))
    .where(eq(spaceMembers.userId, session.user.id))
    .orderBy(desc(spaces.createdAt));

  // Get member counts and scan counts for each space
  const spacesWithStats = await Promise.all(
    userSpaces.map(async ({ space, role }) => {
      const [{ memberCount }] = await db
        .select({ memberCount: count() })
        .from(spaceMembers)
        .where(eq(spaceMembers.spaceId, space.id));

      const [{ scanCount }] = await db
        .select({ scanCount: count() })
        .from(scans)
        .where(eq(scans.spaceId, space.id));

      const recentFindings = await db
        .select()
        .from(findings)
        .where(eq(findings.spaceId, space.id))
        .limit(100);

      return {
        ...space,
        role,
        memberCount,
        scanCount,
        criticalCount: recentFindings.filter((f) => f.severity === "critical").length,
        highCount: recentFindings.filter((f) => f.severity === "high").length,
      };
    })
  );

  return <SpacesClient spaces={spacesWithStats} userId={session.user.id} />;
}
