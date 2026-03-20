import { auth } from "@/lib/auth";
import db from "@/db";
import { findings, findingComments, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { FindingDetailClient } from "./finding-detail-client";

export default async function FindingDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const finding = await db.select().from(findings).where(eq(findings.id, params.id)).get();
  if (!finding) notFound();

  const comments = await db
    .select({ comment: findingComments, user: users })
    .from(findingComments)
    .leftJoin(users, eq(findingComments.userId, users.id))
    .where(eq(findingComments.findingId, finding.id))
    .orderBy(findingComments.createdAt);

  const similarFindings = await db
    .select()
    .from(findings)
    .where(eq(findings.spaceId, finding.spaceId))
    .limit(10);

  return (
    <FindingDetailClient
      finding={finding}
      comments={comments.map((c) => ({ ...c.comment, userName: c.user?.name ?? "Unknown" }))}
      similar={similarFindings.filter((f) => f.id !== finding.id && f.type === finding.type).slice(0, 3)}
      currentUserId={session.user.id}
    />
  );
}
