import {
  calculateGrossMargin,
  calculateHppPerPortion,
  calculateMarginPercent,
  type RecipeLine,
} from "@/lib/calculations/hpp";
import { DEMO_PRODUCTS } from "@/lib/constants/products";
import type { ProductHpp } from "@/types";
import type { CostPeriod } from "@/lib/calculations/operational";

export interface DemoRecipeRow {
  materialName: string;
  unit: string;
  quantityPerUnit: number;
  unitCost: number;
}

export interface DemoOperationalCost {
  id: string;
  label: string;
  amount: number;
  period_type: CostPeriod;
}

/** Resep per porsi — selaras dengan supabase/migrations/002_seed_data.sql */
export const DEMO_PRODUCT_RECIPES: Record<string, DemoRecipeRow[]> = {
  "ceker-bowl-tanpa-tulang-nasi-daun-jeruk": [
    { materialName: "Ceker Tanpa Tulang", unit: "gram", quantityPerUnit: 120, unitCost: 45 },
    { materialName: "Nasi Putih Daun Jeruk", unit: "porsi", quantityPerUnit: 1, unitCost: 3500 },
    { materialName: "Bumbu Mercon", unit: "gram", quantityPerUnit: 25, unitCost: 12 },
    { materialName: "Kemasan Bowl", unit: "pcs", quantityPerUnit: 1, unitCost: 800 },
    { materialName: "Sendok Plastik", unit: "pcs", quantityPerUnit: 1, unitCost: 150 },
  ],
  "ceker-bowl-bakso-mercon-nasi-daun-jeruk": [
    { materialName: "Ceker Tanpa Tulang", unit: "gram", quantityPerUnit: 120, unitCost: 45 },
    { materialName: "Bakso Mercon", unit: "gram", quantityPerUnit: 80, unitCost: 55 },
    { materialName: "Nasi Putih Daun Jeruk", unit: "porsi", quantityPerUnit: 1, unitCost: 3500 },
    { materialName: "Bumbu Mercon", unit: "gram", quantityPerUnit: 25, unitCost: 12 },
    { materialName: "Kemasan Bowl", unit: "pcs", quantityPerUnit: 1, unitCost: 800 },
    { materialName: "Sendok Plastik", unit: "pcs", quantityPerUnit: 1, unitCost: 150 },
  ],
};

export const DEMO_OPERATIONAL_COSTS: DemoOperationalCost[] = [
  { id: "op-1", label: "Gas & Kompor", amount: 150000, period_type: "monthly" },
  { id: "op-2", label: "Kemasan tambahan", amount: 50000, period_type: "monthly" },
  { id: "op-3", label: "Transportasi kampus", amount: 100000, period_type: "monthly" },
];

function recipeToLines(rows: DemoRecipeRow[]): RecipeLine[] {
  return rows.map((r) => ({
    quantityPerUnit: r.quantityPerUnit,
    unitCost: r.unitCost,
  }));
}

export function getDemoProductHppList(): ProductHpp[] {
  return DEMO_PRODUCTS.map((product) => {
    const rows = DEMO_PRODUCT_RECIPES[product.slug] ?? [];
    const hpp = calculateHppPerPortion(recipeToLines(rows));

    return {
      product_id: product.id,
      name: product.name,
      selling_price: product.selling_price,
      hpp_per_portion: hpp,
      gross_margin_per_portion: calculateGrossMargin(product.selling_price, hpp),
      margin_percent: calculateMarginPercent(product.selling_price, hpp),
    };
  });
}

export function getDemoWeightedAverages(): {
  avgSellingPrice: number;
  avgHpp: number;
} {
  const list = getDemoProductHppList();
  if (!list.length) return { avgSellingPrice: 0, avgHpp: 0 };

  const n = list.length;
  return {
    avgSellingPrice:
      list.reduce((s, p) => s + p.selling_price, 0) / n,
    avgHpp: list.reduce((s, p) => s + p.hpp_per_portion, 0) / n,
  };
}
