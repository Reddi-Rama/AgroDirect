-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'CORPORATE_ADMIN', 'PROCUREMENT_MANAGER', 'VILLAGE_COORDINATOR', 'LOGISTICS_MANAGER', 'WAREHOUSE_MANAGER', 'FINANCE_MANAGER', 'FARMER');

-- CreateEnum
CREATE TYPE "Crop" AS ENUM ('WHEAT', 'PADDY');

-- CreateEnum
CREATE TYPE "FarmerStatus" AS ENUM ('PENDING', 'VERIFIED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "FacilityType" AS ENUM ('MILL', 'WAREHOUSE', 'PROCUREMENT_CENTRE');

-- CreateEnum
CREATE TYPE "PlanStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'ACTIVE', 'COMPLETED', 'REJECTED');

-- CreateEnum
CREATE TYPE "OfferStatus" AS ENUM ('DRAFT', 'OFFERED', 'ACCEPTED', 'DECLINED', 'COLLECTED');

-- CreateEnum
CREATE TYPE "TripStatus" AS ENUM ('SCHEDULED', 'COLLECTING', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "QualityResult" AS ENUM ('ACCEPTED', 'PARTIAL', 'REJECTED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'VERIFIED', 'PAID', 'FAILED');

-- CreateEnum
CREATE TYPE "ExpenseCategory" AS ENUM ('LABOUR', 'BAGS', 'STITCHING', 'LOADING', 'UNLOADING', 'TRANSPORT', 'FUEL', 'OTHER');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "farmerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Village" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mandal" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'Telangana',
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "estProductionQtl" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "collectionPoint" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "coordinatorId" TEXT,

    CONSTRAINT "Village_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Farmer" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "villageId" TEXT NOT NULL,
    "address" TEXT,
    "landAcres" DOUBLE PRECISION NOT NULL,
    "crop" "Crop" NOT NULL,
    "estQuantityQtl" DOUBLE PRECISION NOT NULL,
    "harvestReadyDate" TIMESTAMP(3),
    "collectionPoint" TEXT,
    "bankRefEncrypted" TEXT,
    "status" "FarmerStatus" NOT NULL DEFAULT 'PENDING',
    "consentGivenAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Farmer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mediator" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "location" TEXT NOT NULL,

    CONSTRAINT "Mediator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Facility" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "FacilityType" NOT NULL,
    "location" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "capacityQtl" DOUBLE PRECISION NOT NULL,
    "stockQtl" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "Facility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL,
    "regNumber" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "capacityQtl" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcurementPlan" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "crop" "Crop" NOT NULL,
    "season" TEXT NOT NULL,
    "targetQtl" DOUBLE PRECISION NOT NULL,
    "pricePerQtl" DOUBLE PRECISION NOT NULL,
    "budget" DOUBLE PRECISION NOT NULL,
    "qualitySpec" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "status" "PlanStatus" NOT NULL DEFAULT 'DRAFT',

    CONSTRAINT "ProcurementPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FarmerOffer" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "farmerId" TEXT NOT NULL,
    "pricePerQtl" DOUBLE PRECISION NOT NULL,
    "expectedQtl" DOUBLE PRECISION NOT NULL,
    "collectedQtl" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "collectionDate" TIMESTAMP(3) NOT NULL,
    "paymentTerms" TEXT NOT NULL,
    "status" "OfferStatus" NOT NULL DEFAULT 'DRAFT',
    "tripId" TEXT,

    CONSTRAINT "FarmerOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollectionTrip" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "villageId" TEXT NOT NULL,
    "vehicleId" TEXT,
    "facilityId" TEXT NOT NULL,
    "scheduledDate" TIMESTAMP(3) NOT NULL,
    "quantityQtl" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" "TripStatus" NOT NULL DEFAULT 'SCHEDULED',
    "transportCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "labourCost" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "CollectionTrip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediatorPurchase" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "mediatorId" TEXT NOT NULL,
    "pricePerQtl" DOUBLE PRECISION NOT NULL,
    "offeredQtl" DOUBLE PRECISION NOT NULL,
    "bagsIncluded" BOOLEAN NOT NULL DEFAULT false,
    "loadingIncluded" BOOLEAN NOT NULL DEFAULT false,
    "unloadingIncluded" BOOLEAN NOT NULL DEFAULT false,
    "transportIncluded" BOOLEAN NOT NULL DEFAULT false,
    "moisturePct" DOUBLE PRECISION,
    "deliveryLocation" TEXT NOT NULL,
    "handlingCharges" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "acceptedQtl" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalCost" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "MediatorPurchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Weighment" (
    "id" TEXT NOT NULL,
    "facilityId" TEXT NOT NULL,
    "tripId" TEXT,
    "mediatorPurchaseId" TEXT,
    "receivedQtl" DOUBLE PRECISION NOT NULL,
    "acceptedQtl" DOUBLE PRECISION NOT NULL,
    "rejectedQtl" DOUBLE PRECISION NOT NULL,
    "moisturePct" DOUBLE PRECISION NOT NULL,
    "result" "QualityResult" NOT NULL,
    "notes" TEXT,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Weighment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "farmerId" TEXT,
    "mediatorId" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "reference" TEXT,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Expense" (
    "id" TEXT NOT NULL,
    "category" "ExpenseCategory" NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "note" TEXT,
    "incurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Expense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "id" TEXT NOT NULL,
    "farmerId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupportTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_ProcurementPlanToVillage" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_farmerId_key" ON "User"("farmerId");

-- CreateIndex
CREATE UNIQUE INDEX "Village_name_mandal_district_key" ON "Village"("name", "mandal", "district");

-- CreateIndex
CREATE UNIQUE INDEX "Farmer_code_key" ON "Farmer"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_regNumber_key" ON "Vehicle"("regNumber");

-- CreateIndex
CREATE UNIQUE INDEX "_ProcurementPlanToVillage_AB_unique" ON "_ProcurementPlanToVillage"("A", "B");

-- CreateIndex
CREATE INDEX "_ProcurementPlanToVillage_B_index" ON "_ProcurementPlanToVillage"("B");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Village" ADD CONSTRAINT "Village_coordinatorId_fkey" FOREIGN KEY ("coordinatorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Farmer" ADD CONSTRAINT "Farmer_villageId_fkey" FOREIGN KEY ("villageId") REFERENCES "Village"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FarmerOffer" ADD CONSTRAINT "FarmerOffer_planId_fkey" FOREIGN KEY ("planId") REFERENCES "ProcurementPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FarmerOffer" ADD CONSTRAINT "FarmerOffer_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FarmerOffer" ADD CONSTRAINT "FarmerOffer_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "CollectionTrip"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionTrip" ADD CONSTRAINT "CollectionTrip_planId_fkey" FOREIGN KEY ("planId") REFERENCES "ProcurementPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionTrip" ADD CONSTRAINT "CollectionTrip_villageId_fkey" FOREIGN KEY ("villageId") REFERENCES "Village"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionTrip" ADD CONSTRAINT "CollectionTrip_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionTrip" ADD CONSTRAINT "CollectionTrip_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediatorPurchase" ADD CONSTRAINT "MediatorPurchase_planId_fkey" FOREIGN KEY ("planId") REFERENCES "ProcurementPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediatorPurchase" ADD CONSTRAINT "MediatorPurchase_mediatorId_fkey" FOREIGN KEY ("mediatorId") REFERENCES "Mediator"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Weighment" ADD CONSTRAINT "Weighment_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Weighment" ADD CONSTRAINT "Weighment_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "CollectionTrip"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Weighment" ADD CONSTRAINT "Weighment_mediatorPurchaseId_fkey" FOREIGN KEY ("mediatorPurchaseId") REFERENCES "MediatorPurchase"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_mediatorId_fkey" FOREIGN KEY ("mediatorId") REFERENCES "Mediator"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportTicket" ADD CONSTRAINT "SupportTicket_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProcurementPlanToVillage" ADD CONSTRAINT "_ProcurementPlanToVillage_A_fkey" FOREIGN KEY ("A") REFERENCES "ProcurementPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProcurementPlanToVillage" ADD CONSTRAINT "_ProcurementPlanToVillage_B_fkey" FOREIGN KEY ("B") REFERENCES "Village"("id") ON DELETE CASCADE ON UPDATE CASCADE;
