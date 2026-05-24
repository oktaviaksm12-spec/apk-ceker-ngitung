"use client";

import { ProductHppCards } from "@/components/hpp-bep/product-hpp-cards";
import { HppRecipeCalculator } from "@/components/hpp-bep/hpp-recipe-calculator";
import { BepCalculator } from "@/components/hpp-bep/bep-calculator";
import type { OperationalCostRow } from "@/services/hpp-bep.service";
import type { ProductHpp } from "@/types";

interface HppBepModuleProps {
  productHppList: ProductHpp[];
  operationalCosts: OperationalCostRow[];
  unitsSoldMtd?: number;
}

export function HppBepModule({
  productHppList,
  operationalCosts,
  unitsSoldMtd = 0,
}: HppBepModuleProps) {
  return (
    <div className="space-y-6">
      <ProductHppCards products={productHppList} />

      <div className="grid gap-6 lg:grid-cols-2">
        <HppRecipeCalculator />
        <BepCalculator
          products={productHppList}
          operationalCosts={operationalCosts}
          defaultUnitsSoldMtd={unitsSoldMtd}
        />
      </div>
    </div>
  );
}
