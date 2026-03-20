import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/db";
import { scans, scanLogs } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const scan = await db.select().from(scans).where(eq(scans.id, id)).get();
  if (!scan) return new NextResponse("Not found", { status: 404 });

  const logs = await db.select().from(scanLogs).where(eq(scanLogs.scanId, id)).orderBy(scanLogs.createdAt);

  return NextResponse.json({ ...scan, logs });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const body = await req.json();
  await db.update(scans).set(body).where(eq(scans.id, id));
  return NextResponse.json({ ok: true });
}

export const runtime = "nodejs";
