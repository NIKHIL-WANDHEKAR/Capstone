import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/db";
import { findings } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const finding = await db.select().from(findings).where(eq(findings.id, id)).get();
  if (!finding) return new NextResponse("Not found", { status: 404 });
  return NextResponse.json(finding);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const allowed = ["status", "assignedTo"];
  const update: Record<string, unknown> = {};
  for (const key of allowed) { if (key in body) update[key] = body[key]; }
  update.updatedAt = new Date();

  await db.update(findings).set(update).where(eq(findings.id, id));
  return NextResponse.json({ ok: true });
}

export const runtime = "nodejs";
