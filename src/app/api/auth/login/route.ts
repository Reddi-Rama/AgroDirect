import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { COOKIE, signSession } from "@/lib/auth";

const body = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter your email and password" }, { status: 400 });
  const user = await db.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
    include: { villages: { select: { id: true } } },
  });
  const ok = user && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!user || !ok) return NextResponse.json({ error: "Email or password is incorrect" }, { status: 401 });

  const token = await signSession({
    uid: user.id, name: user.name, role: user.role,
    villageIds: user.role === "VILLAGE_COORDINATOR" ? user.villages.map((v) => v.id) : undefined,
  });
  const res = NextResponse.json({ ok: true, role: user.role });
  res.cookies.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 8 * 3600 });
  return res;
}
