import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import db from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json();
  if (!email || !password) return new NextResponse("Email and password required", { status: 400 });
  if (password.length < 8) return new NextResponse("Password must be at least 8 characters", { status: 400 });

  const existing = await db.select().from(users).where(eq(users.email, email)).get();
  if (existing) return new NextResponse("Email already registered", { status: 409 });

  const hashed = await bcrypt.hash(password, 12);
  await db.insert(users).values({ id: uuid(), name, email, password: hashed });
  return NextResponse.json({ ok: true });
}

export const runtime = "nodejs";
