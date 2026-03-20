import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/db";
import { findingComments } from "@/db/schema";
import { v4 as uuid } from "uuid";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { content } = await req.json();
  if (!content?.trim()) return new NextResponse("Content required", { status: 400 });

  const { id: findingId } = await params;
  const id = uuid();
  await db.insert(findingComments).values({
    id,
    findingId,
    userId: session.user.id,
    content: content.trim(),
  });

  return NextResponse.json({ id, findingId, userId: session.user.id, content, createdAt: new Date() });
}

export const runtime = "nodejs";
