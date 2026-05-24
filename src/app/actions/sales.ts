"use server";

import { createSale } from "@/services/sales.service";
import { createSaleSchema } from "@/lib/validations/sale.schema";
import type { CreateSaleInput } from "@/lib/validations/sale.schema";

export type CreateSaleResult =
  | { success: true; saleId: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createSaleAction(
  input: CreateSaleInput
): Promise<CreateSaleResult> {
  const parsed = createSaleSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors as Record<
      string,
      string[]
    >;
    const firstError =
      Object.values(fieldErrors).flat()[0] ?? "Data tidak valid";
    return { success: false, error: firstError, fieldErrors };
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return {
      success: true,
      saleId: `demo-${Date.now()}`,
    };
  }

  const sale = await createSale(parsed.data);

  if (!sale) {
    return {
      success: false,
      error: "Gagal menyimpan transaksi. Periksa koneksi database.",
    };
  }

  return { success: true, saleId: sale.id };
}
