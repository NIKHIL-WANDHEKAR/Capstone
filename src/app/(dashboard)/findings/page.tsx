import { auth } from "@/lib/auth";
import db from "@/db";
import { findings, spaceMembers, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { FindingsClient } from "./findings-client";

export const metadata = { title: "Findings" };

export default async function FindingsPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const memberSpaces = await db
    .select({ spaceId: spaceMembers.spaceId })
    .from(spaceMembers)
    .where(eq(spaceMembers.userId, session.user.id));

  const spaceIds = memberSpaces.map((s) => s.spaceId);

  const allFindings = spaceIds.length > 0
    ? await db
        .select()
        .from(findings)
        .orderBy(desc(findings.createdAt))
        .limit(100)
    : [];

  return <FindingsClient findings={allFindings} />;
}
