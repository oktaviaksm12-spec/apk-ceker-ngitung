import { createClient } from "@/lib/supabase/server";
import { calculateBep } from "@/lib/calculations/bep";
import type { CostPeriod } from "@/lib/calculations/operational";
import {
  DEMO_OPERATIONAL_COSTS,
  getDemoProductHppList,
} from "@/lib/constants/demo-hpp-bep";
import type { BepCalculatorInput } from "@/lib/validations/hpp-bep.schema";
import type { BepSnapshot, ProductHpp } from "@/types";

export interface OperationalCostRow {
  id: string;
  label: string;
  amount: number;
  period_type: CostPeriod;
}

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function getProductHppList(): Promise<ProductHpp[]> {
  if (!isSupabaseConfigured()) return getDemoProductHppList();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("v_product_hpp").select("*");

    if (error || !data?.length) return getDemoProductHppList();
    return data;
  } catch {
    return getDemoProductHppList();
  }
}

export async function getOperationalCosts(): Promise<OperationalCostRow[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_OPERATIONAL_COSTS.map((c) => ({
      id: c.id,
      label: c.label,
      amount: c.amount,
      period_type: c.period_type,
    }));
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("operational_costs")
      .select("id, label, amount, period_type")
      .eq("is_active", true)
      .order("label");

    if (error || !data?.length) {
      return DEMO_OPERATIONAL_COSTS.map((c) => ({
        id: c.id,
        label: c.label,
        amount: c.amount,
        period_type: c.period_type,
      }));
    }

    return data.map((row) => ({
      id: row.id,
      label: row.label,
      amount: Number(row.amount),
      period_type: row.period_type as CostPeriod,
    }));
  } catch {
    return DEMO_OPERATIONAL_COSTS.map((c) => ({
      id: c.id,
      label: c.label,
      amount: c.amount,
      period_type: c.period_type,
    }));
  }
}

export async function saveBepSnapshot(
  input: BepCalculatorInput
): Promise<BepSnapshot | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const result = calculateBep({
    avgSellingPrice: input.avgSellingPrice,
    hppPerPortion: input.hppPerPortion,
    fixedCostsTotal: input.fixedCostsTotal,
  });

  const progress =
    result.bepUnits > 0 && isFinite(result.bepUnits)
      ? Math.min(100, (input.unitsSoldMtd / result.bepUnits) * 100)
      : 0;

  const { data, error } = await supabase
    .from("bep_snapshots")
    .insert({
      avg_selling_price: input.avgSellingPrice,
      hpp_per_portion: input.hppPerPortion,
      contribution_margin: result.contributionMargin,
      fixed_costs_total: input.fixedCostsTotal,
      bep_units: result.bepUnits,
      bep_revenue: result.bepRevenue,
      units_sold_mtd: input.unitsSoldMtd,
      revenue_mtd: input.unitsSoldMtd * input.avgSellingPrice,
      progress_percent: progress,
    })
    .select()
    .single();

  if (error) return null;
  return data;
}
