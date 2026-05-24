import { createClient } from "@/lib/supabase/server";
import { DEMO_CRITICAL_STOCK } from "@/lib/constants/demo-dashboard";
import type { UpdateStockInput } from "@/lib/validations/inventory.schema";
import type { CriticalStock, RawMaterial } from "@/types";

function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function getCriticalStock(): Promise<CriticalStock[]> {
  if (!isSupabaseConfigured()) return DEMO_CRITICAL_STOCK;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("v_critical_stock").select("*");

    if (error || !data?.length) return DEMO_CRITICAL_STOCK;
    return data;
  } catch {
    return DEMO_CRITICAL_STOCK;
  }
}

export async function getAllRawMaterials(): Promise<RawMaterial[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("raw_materials")
    .select("*")
    .order("name");

  if (error) return [];
  return data ?? [];
}

export async function recordStockMovement(
  input: UpdateStockInput
): Promise<boolean> {
  const supabase = await createClient();

  const multiplier =
    input.movementType === "purchase" || input.movementType === "adjustment"
      ? 1
      : -1;

  const { data: material } = await supabase
    .from("raw_materials")
    .select("current_stock")
    .eq("id", input.rawMaterialId)
    .single();

  if (!material) return false;

  const newStock =
    Number(material.current_stock) + multiplier * input.quantity;

  if (newStock < 0) return false;

  const { error: updateError } = await supabase
    .from("raw_materials")
    .update({ current_stock: newStock })
    .eq("id", input.rawMaterialId);

  if (updateError) return false;

  const { error: movementError } = await supabase
    .from("inventory_movements")
    .insert({
      raw_material_id: input.rawMaterialId,
      movement_type: input.movementType,
      quantity: input.quantity,
      unit_cost: input.unitCost,
      reference_note: input.referenceNote,
    });

  return !movementError;
}
