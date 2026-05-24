import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { getCriticalStock } from "@/services/inventory.service";
import { getActiveProducts } from "@/services/products.service";
import {
  getDashboardToday,
  getDailySalesTrend,
} from "@/services/sales.service";

export const metadata = {
  title: "Dashboard — Ceker Bowl Mercon",
};

export default async function DashboardPage() {
  const [today, stock, salesTrend, products] = await Promise.all([
    getDashboardToday(),
    getCriticalStock(),
    getDailySalesTrend(7),
    getActiveProducts(),
  ]);

  return (
    <DashboardOverview
      today={today}
      stock={stock}
      salesTrend={salesTrend}
      products={products}
    />
  );
}
