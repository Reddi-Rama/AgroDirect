import { NextResponse } from "next/server";
import { guard, denied } from "@/lib/auth";
import { comparisonSchema } from "@/lib/schemas";
import { compare, computeLandedCost, mediatorInput } from "@/lib/costing";

export async function POST(req: Request) {
  const s = await guard("comparison:view");
  if (denied(s)) return s;
  const p = comparisonSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Check the fields", fields: p.error.flatten() }, { status: 400 });
  const { direct, mediator, corp } = p.data;
  try {
    const d = computeLandedCost(direct);
    const m = computeLandedCost(mediatorInput(
      { pricePerQtl: mediator.pricePerQtl, quantityQtl: mediator.quantityQtl, acceptedQtl: mediator.acceptedQtl, handlingTotal: mediator.handlingTotal },
      mediator,
      { ...corp, transportTotal: mediator.transportTotal },
    ));
    return NextResponse.json({ direct: d, mediator: m, verdict: compare(d, m) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
