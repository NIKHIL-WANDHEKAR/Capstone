import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/db";
import { scans, scanLogs, spaceMembers } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { v4 as uuid } from "uuid";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const allScans = await db.select().from(scans).orderBy(desc(scans.createdAt)).limit(50);
  return NextResponse.json(allScans);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const body = await req.json();
  const { name, repoId, branch, description, analyses, model, schedule } = body;

  if (!name?.trim()) return new NextResponse("Scan name is required", { status: 400 });
  if (!repoId?.trim()) return new NextResponse("Repository selection is required", { status: 400 });

  // Get first space user belongs to
  const [membership] = await db
    .select()
    .from(spaceMembers)
    .where(eq(spaceMembers.userId, session.user.id))
    .limit(1);

  if (!membership) return new NextResponse("No space found", { status: 400 });

  const id = uuid();
  await db.insert(scans).values({
    id,
    spaceId: membership.spaceId,
    repoId: repoId.trim(),
    name: name.trim(),
    branch: branch ?? "main",
    description: description?.trim() ?? null,
    analyses: analyses ?? ["sast"],
    languages: ["Python"],
    mlModel: model ?? "general",
    schedule: schedule ?? "once",
    status: "queued",
    progress: 0,
    initiatedBy: session.user.id,
  });

  // Simulate scan running asynchronously (in real app use a job queue)
  simulateScan(id, membership.spaceId);

  return NextResponse.json({ id });
}

// Simulate scan progression for demo purposes
async function simulateScan(scanId: string, spaceId: string) {
  const stages = [
    { stage: "Cloning repository", progress: 10, level: "info" as const, msg: `[${new Date().toLocaleTimeString()}] Cloning repository…` },
    { stage: "Parsing AST", progress: 25, level: "info" as const, msg: `[${new Date().toLocaleTimeString()}] Parsing AST (847 functions found)` },
    { stage: "Running SAST", progress: 55, level: "info" as const, msg: `[${new Date().toLocaleTimeString()}] Running SAST analysis…` },
    { stage: "ML Inference", progress: 80, level: "warn" as const, msg: `[${new Date().toLocaleTimeString()}] ⚠ Pattern detected: potential SQL injection` },
    { stage: "Generating report", progress: 95, level: "success" as const, msg: `[${new Date().toLocaleTimeString()}] ✓ Analysis complete, generating report` },
  ];

  // Start scan
  await db.update(scans).set({ status: "running", startedAt: new Date(), progress: 5, currentStage: "Starting" }).where(eq(scans.id, scanId));

  for (const s of stages) {
    await sleep(2000);
    await db.update(scans).set({ progress: s.progress, currentStage: s.stage }).where(eq(scans.id, scanId));
    await db.insert(scanLogs).values({ id: uuid(), scanId, level: s.level, message: s.msg });
  }

  await sleep(2000);
  await db.update(scans).set({
    status: "completed",
    progress: 100,
    totalFindings: 12,
    criticalCount: 1,
    highCount: 3,
    mediumCount: 6,
    lowCount: 2,
    completedAt: new Date(),
    duration: 12,
  }).where(eq(scans.id, scanId));
}

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }

export const runtime = "nodejs";
