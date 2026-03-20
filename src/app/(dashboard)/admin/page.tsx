import db from "@/db";
import { auth } from "@/lib/auth";
import { users, spaces, scans, auditLogs, spaceMembers } from "@/db/schema";
import { count, desc } from "drizzle-orm";
import { AdminClient } from "./admin-client";

export const metadata = { title: "Admin Console" };

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const [{ userCount }] = await db.select({ userCount: count() }).from(users);
  const [{ spaceCount }] = await db.select({ spaceCount: count() }).from(spaces);
  const [{ scanCount }] = await db.select({ scanCount: count() }).from(scans);

  const allUsers = await db.select().from(users).limit(50);
  const allSpaces = await db.select().from(spaces).limit(20);
  const recentAuditLogs = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(20);

  return (
    <AdminClient
      stats={{ userCount, spaceCount, scanCount }}
      users={allUsers}
      spaces={allSpaces}
      auditLogs={recentAuditLogs}
    />
  );
}
