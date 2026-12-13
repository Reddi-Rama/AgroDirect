import { describe, expect, it } from "vitest";
import { compare, computeLandedCost, mediatorInput } from "../src/lib/costing";

describe("computeLandedCost", () => {
  it("sums all components and divides by accepted quantity", () => {
    const r = computeLandedCost({ pricePerQtl: 2000, quantityQtl: 100, acceptedQtl: 95, bagsPerQtl: 10, labourPerQtl: 20, transportTotal: 1000, unloadingPerQtl: 5, handlingTotal: 500 });
    expect(r.totalCost).toBe(200000 + 1000 + 2000 + 1000 + 500 + 500);
    expect(r.costPerAcceptedQtl).toBeCloseTo(r.totalCost / 95);
    expect(r.rejectionPct).toBeCloseTo(5);
  });
  it("defaults accepted to collected and caps it at collected", () => {
    expect(computeLandedCost({ pricePerQtl: 10, quantityQtl: 5 }).acceptedQtl).toBe(5);
    expect(computeLandedCost({ pricePerQtl: 10, quantityQtl: 5, acceptedQtl: 9 }).acceptedQtl).toBe(5);
  });
  it("rejects non-positive quantities", () => {
    expect(() => computeLandedCost({ pricePerQtl: 10, quantityQtl: 0 })).toThrow();
  });
});

describe("mediatorInput + compare", () => {
  const corp = { bagsPerQtl: 18, labourPerQtl: 28, unloadingPerQtl: 6, transportTotal: 1000 };
  it("does not double count what the mediator includes", () => {
    const i = mediatorInput({ pricePerQtl: 2400, quantityQtl: 100 },
      { bagsIncluded: true, loadingIncluded: true, unloadingIncluded: false, transportIncluded: true }, corp);
    expect(i.bagsPerQtl).toBe(0); expect(i.labourPerQtl).toBe(0);
    expect(i.unloadingPerQtl).toBe(6); expect(i.transportTotal).toBe(0);
  });
  it("picks the cheaper model per accepted quintal", () => {
    const d = computeLandedCost({ pricePerQtl: 2300, quantityQtl: 100, bagsPerQtl: 18, labourPerQtl: 28 });
    const m = computeLandedCost({ pricePerQtl: 2500, quantityQtl: 100 });
    expect(compare(d, m).cheaper).toBe("DIRECT");
    expect(compare(m, d).cheaper).toBe("MEDIATOR");
  });
});
