import { auth } from "@/lib/auth";
import db from "@/db";
import { findings, scans, spaceMembers } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ResultsClient } from "./results-client";

export const metadata = { title: "Results" };

export default async function ResultsPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const allFindings = await db.select().from(findings).orderBy(desc(findings.createdAt)).limit(200);
  const allScans = await db.select().from(scans).orderBy(desc(scans.createdAt)).limit(20);

  return <ResultsClient findings={allFindings} scans={allScans} />;
}
