import { PageHeader } from "@/components/layout/page-header";
import { StockStatusCard } from "@/components/dashboard/stock-status-card";
import { getCriticalStock } from "@/services/inventory.service";

export const metadata = {
  title: "Inventaris — Ceker Bowl Mercon",
};

export default async function InventarisPage() {
  const stock = await getCriticalStock();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventaris"
        description="Kelola stok bahan baku dan pantau level persediaan."
      />
      <StockStatusCard items={stock} />
      <p className="text-sm text-gray-500">
        Halaman kelola stok lengkap akan ditambahkan pada tahap berikutnya.
      </p>
    </div>
  );
}
