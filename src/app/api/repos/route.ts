import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/db";
import { repositories, spaceMembers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });
  const repos = await db.select().from(repositories).limit(50);
  return NextResponse.json(repos);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { name, fullName, provider, url, branch, language } = await req.json();
  if (!fullName) return new NextResponse("Repository name required", { status: 400 });

  const [membership] = await db.select().from(spaceMembers).where(eq(spaceMembers.userId, session.user.id)).limit(1);
  if (!membership) return new NextResponse("No space found", { status: 400 });

  const id = uuid();
  await db.insert(repositories).values({
    id,
    spaceId: membership.spaceId,
    name: name ?? fullName.split("/").pop() ?? fullName,
    fullName,
    provider: provider ?? "github",
    url,
    branch: branch ?? "main",
    language,
    status: "synced",
    lastSyncedAt: new Date(),
    createdBy: session.user.id,
  });

  return NextResponse.json({ id });
}

export const runtime = "nodejs";
