import { createClient } from "@/lib/supabase/server";
import {
  DEMO_DASHBOARD_TODAY,
  getDemoDailySalesTrend,
} from "@/lib/constants/demo-dashboard";
import type { CreateSaleInput } from "@/lib/validations/sale.schema";
import type {
  DailySalesTrend,
  DashboardToday,
  Sale,
  WeeklySalesTrend,
} from "@/types";

function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function getDashboardToday(): Promise<DashboardToday> {
  if (!isSupabaseConfigured()) return DEMO_DASHBOARD_TODAY;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("v_dashboard_today")
      .select("*")
      .single();

    if (error || !data) return DEMO_DASHBOARD_TODAY;
    return data;
  } catch {
    return DEMO_DASHBOARD_TODAY;
  }
}

export async function getDailySalesTrend(
  days = 7
): Promise<DailySalesTrend[]> {
  if (!isSupabaseConfigured()) return getDemoDailySalesTrend(days);

  try {
    const supabase = await createClient();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1));
    const startStr = startDate.toISOString().slice(0, 10);

    const { data, error } = await supabase
      .from("sales")
      .select("sale_date, total_amount, total_units")
      .gte("sale_date", startStr)
      .order("sale_date", { ascending: true });

    if (error || !data?.length) return getDemoDailySalesTrend(days);

    const byDate = new Map<string, DailySalesTrend>();

    for (const row of data) {
      const date = row.sale_date as string;
      const existing = byDate.get(date) ?? {
        date,
        total_revenue: 0,
        total_units: 0,
      };
      existing.total_revenue += Number(row.total_amount) || 0;
      existing.total_units += Number(row.total_units) || 0;
      byDate.set(date, existing);
    }

    const result: DailySalesTrend[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      result.push(
        byDate.get(key) ?? { date: key, total_revenue: 0, total_units: 0 }
      );
    }

    return result;
  } catch {
    return getDemoDailySalesTrend(days);
  }
}

export async function getWeeklySalesTrend(): Promise<WeeklySalesTrend[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_weekly_sales_trend")
    .select("*")
    .order("week_start", { ascending: true });

  if (error) return [];
  return data ?? [];
}

export async function createSale(input: CreateSaleInput): Promise<Sale | null> {
  const supabase = await createClient();

  const { data: sale, error: saleError } = await supabase
    .from("sales")
    .insert({
      sold_at: input.soldAt?.toISOString() ?? new Date().toISOString(),
      notes: input.notes,
      total_amount: 0,
      total_units: 0,
    })
    .select()
    .single();

  if (saleError || !sale) return null;

  const items = input.items.map((item) => ({
    sale_id: sale.id,
    product_id: item.productId,
    quantity: item.quantity,
    unit_price: item.unitPrice,
    subtotal: item.quantity * item.unitPrice,
  }));

  const { error: itemsError } = await supabase.from("sale_items").insert(items);

  if (itemsError) return null;
  return sale;
}
