import type {
  CriticalStock,
  DailySalesTrend,
  DashboardToday,
} from "@/types";

export const DEMO_DASHBOARD_TODAY: DashboardToday = {
  revenue_today: 485000,
  units_sold_today: 31,
  transaction_count_today: 18,
};

export const DEMO_CRITICAL_STOCK: CriticalStock[] = [
  {
    id: "1",
    name: "Ceker Tanpa Tulang",
    unit: "gram",
    current_stock: 5000,
    alert_threshold: 2500,
    min_stock: 2000,
    is_critical: true,
    status: "ok",
  },
  {
    id: "2",
    name: "Nasi Putih Daun Jeruk",
    unit: "porsi",
    current_stock: 18,
    alert_threshold: 25,
    min_stock: 20,
    is_critical: true,
    status: "low",
  },
];

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Tren penjualan 7 hari terakhir (data demo) */
export function getDemoDailySalesTrend(days = 7): DailySalesTrend[] {
  const result: DailySalesTrend[] = [];
  const sampleRevenue = [320000, 410000, 285000, 520000, 445000, 390000, 485000];
  const sampleUnits = [22, 28, 19, 35, 30, 26, 31];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const idx = days - 1 - i;
    result.push({
      date: formatDate(d),
      total_revenue: sampleRevenue[idx] ?? 0,
      total_units: sampleUnits[idx] ?? 0,
    });
  }

  return result;
}
