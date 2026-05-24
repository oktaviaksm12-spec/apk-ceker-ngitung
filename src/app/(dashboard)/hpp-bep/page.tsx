import { PageHeader } from "@/components/layout/page-header";
import { HppBepModule } from "@/components/hpp-bep/hpp-bep-module";
import {
  getOperationalCosts,
  getProductHppList,
} from "@/services/hpp-bep.service";
import { getDashboardToday } from "@/services/sales.service";

export const metadata = {
  title: "HPP & BEP — Ceker Bowl Mercon",
};

export default async function HppBepPage() {
  const [productHppList, operationalCosts, today] = await Promise.all([
    getProductHppList(),
    getOperationalCosts(),
    getDashboardToday(),
  ]);

  const unitsSoldMtd = today.units_sold_today * 7;

  return (
    <div>
      <PageHeader
        title="HPP & BEP"
        description="Hitung harga pokok penjualan per porsi dan titik impas bisnis."
      />
      <HppBepModule
        productHppList={productHppList}
        operationalCosts={operationalCosts}
        unitsSoldMtd={unitsSoldMtd}
      />
    </div>
  );
}
