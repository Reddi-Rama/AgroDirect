import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { guard, denied } from "@/lib/auth";

export async function GET() {
  const s = await guard("villages:read");
  if (denied(s)) return s;
  const rows = await db.village.findMany({
    where: s.villageIds ? { id: { in: s.villageIds } } : undefined,
    orderBy: { name: "asc" },
    include: { _count: { select: { farmers: true } }, coordinator: { select: { name: true } } },
  });
  const est = await db.farmer.groupBy({ by: ["villageId"], _sum: { estQuantityQtl: true } });
  const estMap = new Map(est.map((e) => [e.villageId, e._sum.estQuantityQtl ?? 0]));
  const collected = await db.collectionTrip.groupBy({
    by: ["villageId"], where: { status: { in: ["IN_TRANSIT", "DELIVERED"] } }, _sum: { quantityQtl: true },
  });
  const colMap = new Map(collected.map((c) => [c.villageId, c._sum.quantityQtl ?? 0]));
  return NextResponse.json(rows.map((v) => ({
    id: v.id, name: v.name, mandal: v.mandal, district: v.district, lat: v.lat, lng: v.lng,
    collectionPoint: v.collectionPoint, status: v.status, coordinator: v.coordinator?.name ?? null,
    farmers: v._count.farmers, estimatedQtl: estMap.get(v.id) ?? 0, collectedQtl: colMap.get(v.id) ?? 0,
  })));
}

const createSchema = z.object({
  name: z.string().min(2), mandal: z.string().min(2), district: z.string().min(2),
  collectionPoint: z.string().optional(), lat: z.number().optional(), lng: z.number().optional(),
});

export async function POST(req: Request) {
  const s = await guard("villages:write");
  if (denied(s)) return s;
  const p = createSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Check the fields", fields: p.error.flatten().fieldErrors }, { status: 400 });
  const v = await db.village.create({ data: p.data });
  return NextResponse.json({ id: v.id }, { status: 201 });
}
