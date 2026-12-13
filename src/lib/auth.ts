import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { can, Permission, Role } from "./rbac";

export const COOKIE = "agro_session";
export type Session = { uid: string; name: string; role: Role; villageIds?: string[] };

const key = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ chars)");
  return new TextEncoder().encode(s);
};

export async function signSession(s: Session) {
  return new SignJWT({ ...s }).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime("8h").sign(key());
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
const token = cookieStore.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload as unknown as Session;
  } catch { return null; }
}

/** Use at the top of an API route. Returns the session or a 401/403 response. */
export async function guard(permission: Permission): Promise<Session | NextResponse> {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (!can(s.role, permission)) return NextResponse.json({ error: "Your role cannot do this" }, { status: 403 });
  return s;
}
export const denied = (x: Session | NextResponse): x is NextResponse => x instanceof NextResponse;
