import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { guard, denied } from "@/lib/auth";
import { can } from "@/lib/rbac";

export async function GET() {
  const s = await guard("dashboard:view");
  if (denied(s)) return s;
  const money = can(s.role, "finance:view");

  const [farmers, villages, mediators, activePlans, trips, wg, payments, facilities, expenses, tripsByVillage, villageNames, mp] =
    await Promise.all([
      db.farmer.count(),
      db.village.count({ where: { status: "ACTIVE" } }),
      db.mediator.count(),
      db.procurementPlan.count({ where: { status: { in: ["APPROVED", "ACTIVE"] } } }),
      db.collectionTrip.groupBy({ by: ["status"], _sum: { quantityQtl: true } }),
      db.weighment.aggregate({ _sum: { receivedQtl: true, acceptedQtl: true, rejectedQtl: true } }),
      db.payment.groupBy({ by: ["status"], _sum: { amount: true } }),
      db.facility.aggregate({ _sum: { capacityQtl: true, stockQtl: true } }),
      db.expense.groupBy({ by: ["category"], _sum: { amount: true } }),
      db.collectionTrip.groupBy({ by: ["villageId"], _sum: { quantityQtl: true } }),
      db.village.findMany({ select: { id: true, name: true } }),
      db.mediatorPurchase.aggregate({ _sum: { acceptedQtl: true, totalCost: true } }),
    ]);

  const tripQ = (st: string[]) => trips.filter((t) => st.includes(t.status)).reduce((a, t) => a + (t._sum.quantityQtl ?? 0), 0);
  const pay = (st: string) => payments.find((p) => p.status === st)?._sum.amount ?? 0;
  const accepted = wg._sum.acceptedQtl ?? 0;
  const paid = pay("PAID");
  const transportSpend = expenses.find((e) => e.category === "TRANSPORT")?._sum.amount ?? 0;
  const nameOf = new Map(villageNames.map((v) => [v.id, v.name]));
  const directAccepted = Math.max(accepted - (mp._sum.acceptedQtl ?? 0), 0);

  return NextResponse.json({
    isDemoData: (await db.user.count({ where: { email: { endsWith: "@demo.agrodirect.local" } } })) > 0,
    kpis: {
      farmers, activeVillages: villages, mediators, activePlans,
      collectedQtl: tripQ(["COLLECTING", "IN_TRANSIT", "DELIVERED"]),
      awaitingDeliveryQtl: tripQ(["COLLECTING", "IN_TRANSIT"]),
      receivedQtl: wg._sum.receivedQtl ?? 0, acceptedQtl: accepted, rejectedQtl: wg._sum.rejectedQtl ?? 0,
      availableCapacityQtl: (facilities._sum.capacityQtl ?? 0) - (facilities._sum.stockQtl ?? 0),
      capacityQtl: facilities._sum.capacityQtl ?? 0,
      ...(money ? {
        farmerPaymentsPending: pay("PENDING") + pay("VERIFIED"), paidToDate: paid,
        transportSpend, mediatorSpend: mp._sum.totalCost ?? 0,
        avgCostPerQtl: accepted > 0 ? (paid + (mp._sum.totalCost ?? 0)) / accepted : null,
      } : {}),
    },
    charts: {
      villageWise: tripsByVillage.map((t) => ({ village: nameOf.get(t.villageId) ?? "?", qtl: t._sum.quantityQtl ?? 0 })),
      modelSplit: [
        { model: "Direct from farmers", qtl: directAccepted },
        { model: "Through mediators", qtl: mp._sum.acceptedQtl ?? 0 },
      ],
      paymentStatus: money ? payments.map((p) => ({ status: p.status, amount: p._sum.amount ?? 0 })) : [],
      expenses: money ? expenses.map((e) => ({ category: e.category, amount: e._sum.amount ?? 0 })) : [],
    },
  });
}
