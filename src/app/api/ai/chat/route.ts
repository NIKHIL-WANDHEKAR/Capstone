import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const SYSTEM = `You are CodeSentinel AI, an expert security analyst embedded in a static code analysis platform.
You help developers understand vulnerabilities, explain security concepts, and provide remediation guidance.
Be concise, practical, and technically precise. Use code examples when helpful.
Format responses clearly with markdown when appropriate.`;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { messages } = await req.json();
  if (!messages?.length) return new NextResponse("Messages required", { status: 400 });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ 
      response: "AI service not configured. Please add ANTHROPIC_API_KEY to your environment variables." 
    });
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json", 
        "x-api-key": apiKey, 
        "anthropic-version": "2023-06-01" 
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM,
        messages: messages.map((m: any) => ({
          role: m.role,
          content: m.content
        }))
      }),
    });

    const data = await res.json();
    return NextResponse.json({ response: data.content?.[0]?.text });
  } catch (e) {
    console.error("AI chat error:", e);
    return NextResponse.json({ response: "Failed to connect to AI service. Please check your API key." });
  }
}

export const runtime = "nodejs";
