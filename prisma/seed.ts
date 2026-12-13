/* DEMO DATA ONLY. All names, numbers, coordinates and prices are fictional/approximate. */
import { PrismaClient, Role, Crop } from "@prisma/client";
import bcrypt from "bcryptjs";
import { encryptField } from "../src/lib/crypto";

const db = new PrismaClient();
const PASSWORD = "Demo@12345";

async function main() {
  await db.$transaction([
    db.supportTicket.deleteMany(), db.payment.deleteMany(), db.weighment.deleteMany(),
    db.farmerOffer.deleteMany(), db.collectionTrip.deleteMany(), db.mediatorPurchase.deleteMany(),
    db.expense.deleteMany(), db.procurementPlan.deleteMany(), db.vehicle.deleteMany(),
    db.facility.deleteMany(), db.mediator.deleteMany(), db.user.deleteMany(),
    db.farmer.deleteMany(), db.village.deleteMany(),
  ]);
  const hash = await bcrypt.hash(PASSWORD, 10);
  const mk = (email: string, name: string, role: Role) =>
    db.user.create({ data: { email: `${email}@demo.agrodirect.local`, name, role, passwordHash: hash } });

  await mk("admin", "Demo Super Admin", "SUPER_ADMIN");
  await mk("corporate", "Demo Corporate Admin", "CORPORATE_ADMIN");
  await mk("procurement", "Demo Procurement Manager", "PROCUREMENT_MANAGER");
  await mk("logistics", "Demo Logistics Manager", "LOGISTICS_MANAGER");
  await mk("warehouse", "Demo Warehouse Manager", "WAREHOUSE_MANAGER");
  await mk("finance", "Demo Finance Manager", "FINANCE_MANAGER");
  const coord = await mk("coordinator", "Demo Village Coordinator", "VILLAGE_COORDINATOR");

  const vdata = [
    ["Geesugonda", "Geesugonda", 17.9, 79.7], ["Parkal", "Parkal", 18.2, 79.9],
    ["Atmakur", "Atmakur", 18.0, 79.8], ["Sangem", "Sangem", 17.95, 79.85],
    ["Nekkonda", "Nekkonda", 17.8, 79.95], ["Raiparthy", "Raiparthy", 17.7, 79.6],
  ] as const;
  const villages = [];
  for (const [i, [name, mandal, lat, lng]] of vdata.entries())
    villages.push(await db.village.create({
      data: { name, mandal, district: "Warangal", lat, lng, collectionPoint: `${name} village centre`, coordinatorId: i < 2 ? coord.id : null },
    }));

  const mill = await db.facility.create({ data: { name: "Demo Rice Mill A", type: "MILL", location: "Warangal", capacityQtl: 20000, stockQtl: 6200 } });
  const wh = await db.facility.create({ data: { name: "Demo Warehouse B", type: "WAREHOUSE", location: "Hanamkonda", capacityQtl: 30000, stockQtl: 9800 } });
  const veh = await Promise.all(["TS-03-DM-1001", "TS-03-DM-1002", "TS-03-DM-1003"].map((r) =>
    db.vehicle.create({ data: { regNumber: r, kind: "TRACTOR_TROLLEY", capacityQtl: 60 } })));

  const plan = await db.procurementPlan.create({
    data: {
      title: "Paddy Rabi 2026 – Warangal cluster", crop: "PADDY", season: "Rabi 2026", targetQtl: 5000,
      pricePerQtl: 2300, budget: 12000000, qualitySpec: "Moisture ≤ 17%, FAQ grade", status: "ACTIVE",
      startDate: new Date("2026-04-01"), endDate: new Date("2026-05-31"),
      villages: { connect: villages.map((v) => ({ id: v.id })) },
    },
  });

  const names = ["Ramesh", "Suresh", "Lakshmi", "Venkat", "Anjali", "Srinivas", "Padma", "Narsimha", "Kavitha", "Mallesh", "Saritha", "Yadagiri"];
  const farmers = [];
  for (let i = 0; i < 24; i++) {
    const v = villages[i % villages.length];
    farmers.push(await db.farmer.create({
      data: {
        code: `F-DEMO${String(i + 1).padStart(3, "0")}`, fullName: `${names[i % names.length]} (demo ${i + 1})`,
        mobile: `98${String(70000000 + i * 1371).padStart(8, "0")}`, villageId: v.id,
        landAcres: 2 + (i % 5), crop: i % 6 === 5 ? "WHEAT" : "PADDY", estQuantityQtl: 40 + (i % 7) * 12,
        harvestReadyDate: new Date("2026-04-15"), collectionPoint: v.collectionPoint,
        bankRefEncrypted: encryptField(`DEMO-AC-${1000 + i}`), status: i % 8 === 0 ? "PENDING" : "VERIFIED",
        consentGivenAt: new Date(),
      },
    }));
  }

  // Trips, weighments, payments: one trip per village
  for (const [i, v] of villages.entries()) {
    const qty = 120 + i * 35;
    const status = i < 3 ? "DELIVERED" : i < 5 ? "IN_TRANSIT" : "SCHEDULED";
    const trip = await db.collectionTrip.create({
      data: {
        planId: plan.id, villageId: v.id, vehicleId: veh[i % 3].id, facilityId: i % 2 ? wh.id : mill.id,
        scheduledDate: new Date(`2026-04-${10 + i}`), quantityQtl: status === "SCHEDULED" ? 0 : qty, status,
        transportCost: qty * 22, labourCost: qty * 28,
      },
    });
    if (status === "DELIVERED") {
      const rej = qty * 0.03;
      await db.weighment.create({
        data: { facilityId: trip.facilityId, tripId: trip.id, receivedQtl: qty, acceptedQtl: qty - rej, rejectedQtl: rej, moisturePct: 16.2, result: "ACCEPTED", approved: true },
      });
      for (const f of farmers.filter((f) => f.villageId === v.id).slice(0, 3))
        await db.payment.create({ data: { farmerId: f.id, amount: Math.round((qty / 3) * 2300 * 0.97), status: i === 0 ? "PAID" : "PENDING", reference: `DEMO-PAY-${f.code}`, paidAt: i === 0 ? new Date() : null } });
    }
    await db.expense.createMany({ data: [
      { category: "TRANSPORT", amount: qty * 22, note: `Trip ${v.name}` },
      { category: "LABOUR", amount: qty * 28, note: `Filling/stitching/loading ${v.name}` },
      { category: "BAGS", amount: qty * 18, note: `Bags ${v.name}` },
    ] });
  }

  const med = await db.mediator.create({ data: { name: "Demo Mediator – Sai Traders", mobile: "9876500000", location: "Warangal market yard" } });
  const mpQty = 600, mpAccepted = 582, mpPrice = 2380, handling = 3000;
  const mpTotal = mpPrice * mpQty + handling;
  const mpurchase = await db.mediatorPurchase.create({
    data: { planId: plan.id, mediatorId: med.id, pricePerQtl: mpPrice, offeredQtl: mpQty, bagsIncluded: true, loadingIncluded: true, unloadingIncluded: false, transportIncluded: true, moisturePct: 16.8, deliveryLocation: "Demo Rice Mill A", handlingCharges: handling, acceptedQtl: mpAccepted, totalCost: mpTotal },
  });
  await db.weighment.create({ data: { facilityId: mill.id, mediatorPurchaseId: mpurchase.id, receivedQtl: mpQty, acceptedQtl: mpAccepted, rejectedQtl: mpQty - mpAccepted, moisturePct: 16.8, result: "PARTIAL", approved: true } });
  await db.payment.create({ data: { mediatorId: med.id, amount: mpTotal, status: "VERIFIED" } });

  console.log("Seeded DEMO data. Log in with <role>@demo.agrodirect.local / " + PASSWORD);
}
main().finally(() => db.$disconnect());
