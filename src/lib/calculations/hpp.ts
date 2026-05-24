export interface RecipeLine {
  quantityPerUnit: number;
  unitCost: number;
}

/**
 * HPP per porsi = Σ (kuantitas bahan × harga satuan bahan)
 */
export function calculateHppPerPortion(recipeLines: RecipeLine[]): number {
  return recipeLines.reduce(
    (sum, line) => sum + line.quantityPerUnit * line.unitCost,
    0
  );
}

export function calculateGrossMargin(
  sellingPrice: number,
  hppPerPortion: number
): number {
  return sellingPrice - hppPerPortion;
}

export function calculateMarginPercent(
  sellingPrice: number,
  hppPerPortion: number
): number {
  if (sellingPrice <= 0) return 0;
  return ((sellingPrice - hppPerPortion) / sellingPrice) * 100;
}
