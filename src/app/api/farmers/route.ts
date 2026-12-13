import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { guard, denied } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { farmerSchema } from "@/lib/schemas";
import { encryptField } from "@/lib/crypto";

const mask = (m: string) => "XXXXXX" + m.slice(-4);

export async function GET(req: Request) {
  const s = await guard("farmers:read");
  if (denied(s)) return s;
  const u = new URL(req.url);
  const q = u.searchParams.get("q")?.trim();
  const villageId = u.searchParams.get("villageId") || undefined;
  const crop = u.searchParams.get("crop");

  const where: Prisma.FarmerWhereInput = {
    ...(q ? { OR: [{ fullName: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }] } : {}),
    ...(crop === "WHEAT" || crop === "PADDY" ? { crop } : {}),
    villageId: s.villageIds ? { in: villageId ? s.villageIds.filter((v) => v === villageId) : s.villageIds } : villageId,
  };
  const rows = await db.farmer.findMany({
    where, orderBy: { createdAt: "desc" }, take: 200,
    include: { village: { select: { name: true, mandal: true } } },
  });
  const showMobile = can(s.role, "farmers:write") || can(s.role, "farmers:read_sensitive");
  return NextResponse.json(
    rows.map(({ bankRefEncrypted, mobile, ...f }) => ({ ...f, mobile: showMobile ? mobile : mask(mobile), hasBankRef: !!bankRefEncrypted })),
  );
}

export async function POST(req: Request) {
  const s = await guard("farmers:write");
  if (denied(s)) return s;
  const parsed = farmerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the highlighted fields", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  const { bankRef, consent, harvestReadyDate, ...d } = parsed.data;
  if (s.villageIds && !s.villageIds.includes(d.villageId))
    return NextResponse.json({ error: "This village is not assigned to you" }, { status: 403 });
  const farmer = await db.farmer.create({
    data: {
      ...d,
      code: "F-" + Date.now().toString(36).toUpperCase(),
      harvestReadyDate: harvestReadyDate ? new Date(harvestReadyDate) : null,
      bankRefEncrypted: bankRef ? encryptField(bankRef) : null,
      consentGivenAt: new Date(),
    },
  });
  return NextResponse.json({ id: farmer.id, code: farmer.code }, { status: 201 });
}
