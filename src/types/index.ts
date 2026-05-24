export type StockAlertLevel = "ok" | "low" | "critical";

export type InventoryMovementType =
  | "purchase"
  | "usage"
  | "adjustment"
  | "waste";

export interface Product {
  id: string;
  name: string;
  slug: string;
  selling_price: number;
  is_active: boolean;
  description: string | null;
}

export interface RawMaterial {
  id: string;
  name: string;
  unit: string;
  unit_cost: number;
  min_stock: number;
  current_stock: number;
  alert_threshold: number;
  is_critical: boolean;
}

export interface Sale {
  id: string;
  sold_at: string;
  sale_date: string;
  total_amount: number;
  total_units: number;
  notes: string | null;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  hpp_snapshot: number | null;
}

export interface DashboardToday {
  revenue_today: number;
  units_sold_today: number;
  transaction_count_today: number;
}

export interface CriticalStock {
  id: string;
  name: string;
  unit: string;
  current_stock: number;
  alert_threshold: number;
  min_stock: number;
  is_critical: boolean;
  status: StockAlertLevel;
}

export interface WeeklySalesTrend {
  week_start: string;
  total_revenue: number;
  total_units: number;
  transaction_count: number;
}

export interface DailySalesTrend {
  date: string;
  total_revenue: number;
  total_units: number;
}

export interface ProductHpp {
  product_id: string;
  name: string;
  selling_price: number;
  hpp_per_portion: number;
  gross_margin_per_portion: number;
  margin_percent: number;
}

export interface BepSnapshot {
  id: string;
  calculated_at: string;
  avg_selling_price: number;
  hpp_per_portion: number;
  contribution_margin: number;
  fixed_costs_total: number;
  bep_units: number;
  bep_revenue: number;
  units_sold_mtd: number;
  revenue_mtd: number;
  progress_percent: number;
}
