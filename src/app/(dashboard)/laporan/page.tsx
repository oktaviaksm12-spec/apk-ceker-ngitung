import { PageHeader } from "@/components/layout/page-header";
import { SalesTrendChart } from "@/components/charts/sales-trend-chart";
import { getDailySalesTrend } from "@/services/sales.service";

export const metadata = {
  title: "Laporan — Ceker Bowl Mercon",
};

export default async function LaporanPage() {
  const salesTrend = await getDailySalesTrend(7);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan Keuangan"
        description="Analisis tren penjualan dan performa bisnis."
      />
      <SalesTrendChart data={salesTrend} />
    </div>
  );
}
