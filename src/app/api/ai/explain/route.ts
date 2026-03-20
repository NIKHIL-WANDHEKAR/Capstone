import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/db";
import { findings } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { findingId, mode } = await req.json();
  const finding = await db.select().from(findings).where(eq(findings.id, findingId)).get();
  if (!finding) return new NextResponse("Finding not found", { status: 404 });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    const fallback = mode === "fix"
      ? `To fix this ${finding.severity} ${finding.type} issue:\n\n${finding.remediation ?? "Review the vulnerable code and apply proper input validation and sanitization."}`
      : `This is a ${finding.severity} severity ${finding.type} vulnerability.\n\n${finding.description}\n\nCWE: ${finding.cwe ?? "N/A"} | CVSS: ${finding.cvssScore ?? "N/A"}`;
    return NextResponse.json({ explanation: fallback });
  }

  const prompt = mode === "fix"
    ? `Provide a concrete, step-by-step fix for this vulnerability:\nTitle: ${finding.title}\nFile: ${finding.filePath}\nCode: ${finding.codeSnippet}\nDescription: ${finding.description}`
    : `Explain this vulnerability clearly for a developer:\nTitle: ${finding.title}\nSeverity: ${finding.severity}\nCWE: ${finding.cwe}\nDescription: ${finding.description}\nCode: ${finding.codeSnippet}`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 800,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await res.json();
    return NextResponse.json({ explanation: data.content?.[0]?.text });
  } catch {
    return NextResponse.json({ explanation: "AI analysis failed. Check your API key." });
  }
}

export const runtime = "nodejs";
