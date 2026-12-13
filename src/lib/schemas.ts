import { z } from "zod";

export const farmerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number"),
  villageId: z.string().min(1),
  address: z.string().max(300).optional(),
  landAcres: z.coerce.number().positive().max(10000),
  crop: z.enum(["WHEAT", "PADDY"]),
  estQuantityQtl: z.coerce.number().positive().max(100000),
  harvestReadyDate: z.string().optional(),
  collectionPoint: z.string().max(120).optional(),
  bankRef: z.string().max(60).optional(),
  consent: z.literal(true, { errorMap: () => ({ message: "Farmer consent is required" }) }),
});
export type FarmerInput = z.infer<typeof farmerSchema>;

export const comparisonSchema = z.object({
  direct: z.object({
    pricePerQtl: z.coerce.number().positive(), quantityQtl: z.coerce.number().positive(),
    acceptedQtl: z.coerce.number().positive().optional(),
    bagsPerQtl: z.coerce.number().min(0), labourPerQtl: z.coerce.number().min(0),
    transportTotal: z.coerce.number().min(0), unloadingPerQtl: z.coerce.number().min(0),
    handlingTotal: z.coerce.number().min(0).optional(),
  }),
  mediator: z.object({
    pricePerQtl: z.coerce.number().positive(), quantityQtl: z.coerce.number().positive(),
    acceptedQtl: z.coerce.number().positive().optional(),
    handlingTotal: z.coerce.number().min(0).optional(),
    bagsIncluded: z.boolean(), loadingIncluded: z.boolean(),
    unloadingIncluded: z.boolean(), transportIncluded: z.boolean(),
    transportTotal: z.coerce.number().min(0),
  }),
  corp: z.object({
    bagsPerQtl: z.coerce.number().min(0), labourPerQtl: z.coerce.number().min(0),
    unloadingPerQtl: z.coerce.number().min(0),
  }),
});
