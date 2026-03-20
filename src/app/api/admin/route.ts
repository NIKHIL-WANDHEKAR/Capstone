import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/db";
import { users, spaces, scans, auditLogs } from "@/db/schema";
import { count, desc } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const [{ userCount }] = await db.select({ userCount: count() }).from(users);
  const [{ spaceCount }] = await db.select({ spaceCount: count() }).from(spaces);
  const [{ scanCount }] = await db.select({ scanCount: count() }).from(scans);
  const recentLogs = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(50);

  return NextResponse.json({ userCount, spaceCount, scanCount, auditLogs: recentLogs });
}

export const runtime = "nodejs";
