import { Banknote, UtensilsCrossed, Receipt } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { StockStatusCard } from "@/components/dashboard/stock-status-card";
import { SalesTrendChart } from "@/components/charts/sales-trend-chart";
import { QuickSaleForm } from "@/components/forms/quick-sale-form";
import { PageHeader } from "@/components/layout/page-header";
import { formatRupiah, formatNumber } from "@/lib/utils/format";
import type {
  CriticalStock,
  DailySalesTrend,
  DashboardToday,
  Product,
} from "@/types";

interface DashboardOverviewProps {
  today: DashboardToday;
  stock: CriticalStock[];
  salesTrend: DailySalesTrend[];
  products: Product[];
}

export function DashboardOverview({
  today,
  stock,
  salesTrend,
  products,
}: DashboardOverviewProps) {
  const todayLabel = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={todayLabel}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Penjualan Hari Ini"
          value={formatRupiah(today.revenue_today)}
          subtitle={`${today.transaction_count_today} transaksi`}
          icon={Banknote}
          accent="brand"
        />
        <StatCard
          title="Porsi Terjual"
          value={formatNumber(today.units_sold_today)}
          subtitle="Unit menu terjual hari ini"
          icon={UtensilsCrossed}
          accent="mercon"
        />
        <StatCard
          title="Transaksi"
          value={formatNumber(today.transaction_count_today)}
          subtitle="Jumlah struk / input hari ini"
          icon={Receipt}
          accent="blue"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SalesTrendChart data={salesTrend} />
        </div>
        <div className="lg:col-span-2">
          <StockStatusCard items={stock} />
        </div>
      </div>

      <QuickSaleForm products={products} />
    </div>
  );
}
