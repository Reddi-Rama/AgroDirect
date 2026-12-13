/**
 * Landed-cost model. Both procurement models are normalised to the same boundary:
 * "cost to the corporation of grain that has been ACCEPTED at the receiving facility".
 * Items a mediator already includes in their price are zero here; items the corporation
 * must arrange itself are counted. All money in INR, quantities in quintals.
 */
export type CostInput = {
  pricePerQtl: number;
  quantityQtl: number;        // quantity bought / collected
  acceptedQtl?: number;       // quantity accepted at facility (defaults to quantityQtl)
  bagsPerQtl?: number;        // bag cost per quintal borne by corporation
  labourPerQtl?: number;      // filling + stitching + loading borne by corporation
  transportTotal?: number;    // total transport cost borne by corporation
  unloadingPerQtl?: number;
  handlingTotal?: number;     // mediator handling charges, farmer-service overheads
};

export type CostResult = {
  grainCost: number; bagCost: number; labourCost: number; transportCost: number;
  unloadingCost: number; handlingCost: number;
  totalCost: number; acceptedQtl: number; costPerAcceptedQtl: number; rejectionPct: number;
};

const n = (x: number | undefined) => (Number.isFinite(x) ? (x as number) : 0);

export function computeLandedCost(i: CostInput): CostResult {
  if (i.quantityQtl <= 0) throw new Error("quantityQtl must be positive");
  const accepted = Math.min(n(i.acceptedQtl ?? i.quantityQtl), i.quantityQtl);
  if (accepted <= 0) throw new Error("acceptedQtl must be positive");
  const grainCost = i.pricePerQtl * i.quantityQtl;
  const bagCost = n(i.bagsPerQtl) * i.quantityQtl;
  const labourCost = n(i.labourPerQtl) * i.quantityQtl;
  const transportCost = n(i.transportTotal);
  const unloadingCost = n(i.unloadingPerQtl) * i.quantityQtl;
  const handlingCost = n(i.handlingTotal);
  const totalCost = grainCost + bagCost + labourCost + transportCost + unloadingCost + handlingCost;
  return {
    grainCost, bagCost, labourCost, transportCost, unloadingCost, handlingCost,
    totalCost, acceptedQtl: accepted,
    costPerAcceptedQtl: totalCost / accepted,
    rejectionPct: ((i.quantityQtl - accepted) / i.quantityQtl) * 100,
  };
}

export type MediatorTerms = {
  bagsIncluded: boolean; loadingIncluded: boolean; unloadingIncluded: boolean; transportIncluded: boolean;
};

/** Costs the corporation must add on top of a mediator's price, given what the mediator includes. */
export function mediatorInput(
  base: Pick<CostInput, "pricePerQtl" | "quantityQtl" | "acceptedQtl" | "handlingTotal">,
  terms: MediatorTerms,
  corp: { bagsPerQtl: number; labourPerQtl: number; unloadingPerQtl: number; transportTotal: number },
): CostInput {
  return {
    ...base,
    bagsPerQtl: terms.bagsIncluded ? 0 : corp.bagsPerQtl,
    labourPerQtl: terms.loadingIncluded ? 0 : corp.labourPerQtl,
    unloadingPerQtl: terms.unloadingIncluded ? 0 : corp.unloadingPerQtl,
    transportTotal: terms.transportIncluded ? 0 : corp.transportTotal,
  };
}

export function compare(direct: CostResult, mediator: CostResult) {
  const diff = mediator.costPerAcceptedQtl - direct.costPerAcceptedQtl;
  return {
    cheaper: Math.abs(diff) < 0.005 ? "EQUAL" : diff > 0 ? "DIRECT" : "MEDIATOR",
    savingPerQtl: Math.abs(diff),
    savingTotalOnDirectQty: Math.abs(diff) * direct.acceptedQtl,
  } as const;
}
