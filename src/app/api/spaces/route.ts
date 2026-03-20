import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/db";
import { spaces, spaceMembers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const userSpaces = await db
    .select({ space: spaces })
    .from(spaceMembers)
    .innerJoin(spaces, eq(spaceMembers.spaceId, spaces.id))
    .where(eq(spaceMembers.userId, session.user.id));

  return NextResponse.json(userSpaces.map((s) => s.space));
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { name, description, type, maxScans, storage } = await req.json();
  if (!name?.trim()) return new NextResponse("Space name is required", { status: 400 });

  const id = uuid();
  await db.insert(spaces).values({
    id,
    name: name.trim(),
    description: description?.trim() ?? null,
    type: type ?? "Development",
    maxScansPerMonth: maxScans ?? 100,
    storageLimit: storage ?? 50,
    createdBy: session.user.id,
  });

  // Creator is admin
  await db.insert(spaceMembers).values({
    spaceId: id,
    userId: session.user.id,
    role: "Admin",
  });

  return NextResponse.json({ id });
}

export const runtime = "nodejs";
