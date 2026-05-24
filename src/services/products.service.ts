import { createClient } from "@/lib/supabase/server";
import { DEMO_PRODUCTS } from "@/lib/constants/products";
import type { Product } from "@/types";

export async function getActiveProducts(): Promise<Product[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return DEMO_PRODUCTS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("name");

    if (error || !data?.length) return DEMO_PRODUCTS;
    return data;
  } catch {
    return DEMO_PRODUCTS;
  }
}
