export interface BepInput {
  avgSellingPrice: number;
  hppPerPortion: number;
  fixedCostsTotal: number;
}

export interface BepResult {
  contributionMargin: number;
  bepUnits: number;
  bepRevenue: number;
}

/**
 * BEP unit = Biaya tetap ÷ (Harga jual − HPP)
 * BEP rupiah = BEP unit × Harga jual rata-rata
 */
export function calculateBep(input: BepInput): BepResult {
  const contributionMargin = input.avgSellingPrice - input.hppPerPortion;

  if (contributionMargin <= 0) {
    return {
      contributionMargin,
      bepUnits: Infinity,
      bepRevenue: Infinity,
    };
  }

  const bepUnits = input.fixedCostsTotal / contributionMargin;
  const bepRevenue = bepUnits * input.avgSellingPrice;

  return {
    contributionMargin,
    bepUnits: Math.ceil(bepUnits),
    bepRevenue: Math.ceil(bepRevenue),
  };
}

export function calculateBepProgress(
  unitsSold: number,
  bepUnits: number
): number {
  if (!isFinite(bepUnits) || bepUnits <= 0) return 0;
  return Math.min(100, (unitsSold / bepUnits) * 100);
}
