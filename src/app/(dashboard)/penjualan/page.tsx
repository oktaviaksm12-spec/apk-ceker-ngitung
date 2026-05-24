import { SaleForm } from "@/components/forms/sale-form";
import { PageHeader } from "@/components/layout/page-header";
import { getActiveProducts } from "@/services/products.service";

export const metadata = {
  title: "Input Penjualan — Ceker Bowl Mercon",
};

export default async function PenjualanPage() {
  const products = await getActiveProducts();

  return (
    <div>
      <PageHeader
        title="Input Penjualan"
        description="Catat transaksi lengkap dengan banyak item sekaligus."
      />
      <SaleForm products={products} />
    </div>
  );
}
