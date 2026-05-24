"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  calculateBep,
  calculateBepProgress,
} from "@/lib/calculations/bep";
import {
  computeFixedCostsTotal,
  type CostPeriod,
} from "@/lib/calculations/operational";
import type { OperationalCostRow } from "@/services/hpp-bep.service";
import {
  bepCalculatorSchema,
  type BepCalculatorInput,
} from "@/lib/validations/hpp-bep.schema";
import { formatNumber, formatRupiah } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { ProductHpp } from "@/types";

interface BepCalculatorProps {
  products: ProductHpp[];
  operationalCosts: OperationalCostRow[];
  defaultUnitsSoldMtd?: number;
}

export function BepCalculator({
  products,
  operationalCosts,
  defaultUnitsSoldMtd = 0,
}: BepCalculatorProps) {
  const [costPeriod, setCostPeriod] = useState<CostPeriod>("monthly");
  const [productSource, setProductSource] = useState<string>("weighted");

  const fixedFromOps = useMemo(
    () => computeFixedCostsTotal(operationalCosts, costPeriod),
    [operationalCosts, costPeriod]
  );

  const weighted = useMemo(() => {
    if (!products.length) return { price: 0, hpp: 0 };
    const n = products.length;
    return {
      price: products.reduce((s, p) => s + p.selling_price, 0) / n,
      hpp: products.reduce((s, p) => s + p.hpp_per_portion, 0) / n,
    };
  }, [products]);

  const defaultProduct = products[0];

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<BepCalculatorInput>({
    resolver: zodResolver(bepCalculatorSchema),
    defaultValues: {
      avgSellingPrice: Math.round(weighted.price) || defaultProduct?.selling_price || 15000,
      hppPerPortion: Math.round(weighted.hpp) || defaultProduct?.hpp_per_portion || 0,
      fixedCostsTotal: fixedFromOps,
      unitsSoldMtd: defaultUnitsSoldMtd,
    },
  });

  const avgSellingPrice = watch("avgSellingPrice") || 0;
  const hppPerPortion = watch("hppPerPortion") || 0;
  const fixedCostsTotal = watch("fixedCostsTotal") ?? fixedFromOps;
  const unitsSoldMtd = watch("unitsSoldMtd") || 0;

  const bep = useMemo(
    () =>
      calculateBep({
        avgSellingPrice,
        hppPerPortion,
        fixedCostsTotal,
      }),
    [avgSellingPrice, hppPerPortion, fixedCostsTotal]
  );

  const progress = calculateBepProgress(unitsSoldMtd, bep.bepUnits);
  const contributionWarning = bep.contributionMargin <= 0;

  const applyProductPreset = (source: string) => {
    setProductSource(source);
    if (source === "weighted") {
      setValue("avgSellingPrice", Math.round(weighted.price));
      setValue("hppPerPortion", Math.round(weighted.hpp));
      return;
    }
    const product = products.find((p) => p.product_id === source);
    if (product) {
      setValue("avgSellingPrice", product.selling_price);
      setValue("hppPerPortion", Math.round(product.hpp_per_portion));
    }
  };

  const syncFixedCosts = () => {
    setValue("fixedCostsTotal", Math.round(fixedFromOps));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-brand-600" />
          Kalkulator BEP
        </CardTitle>
        <p className="text-sm text-gray-500">
          Titik impas = biaya tetap ÷ (harga jual − HPP variabel).
        </p>
      </CardHeader>

      <form
        className="space-y-4"
        onSubmit={handleSubmit(() => undefined)}
      >
        <div>
          <Label htmlFor="bep-product">Sumber HPP & harga</Label>
          <Select
            id="bep-product"
            value={productSource}
            onChange={(e) => applyProductPreset(e.target.value)}
            className="mt-1"
          >
            <option value="weighted">Rata-rata semua produk</option>
            {products.map((p) => (
              <option key={p.product_id} value={p.product_id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="avgSellingPrice">Harga jual rata-rata (Rp)</Label>
            <Input
              id="avgSellingPrice"
              type="number"
              min={1}
              inputMode="numeric"
              error={!!errors.avgSellingPrice}
              className="mt-1"
              {...register("avgSellingPrice", { valueAsNumber: true })}
            />
            {errors.avgSellingPrice && (
              <p className="mt-1 text-xs text-red-600">
                {errors.avgSellingPrice.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="hppPerPortion">HPP per porsi (Rp)</Label>
            <Input
              id="hppPerPortion"
              type="number"
              min={0}
              inputMode="numeric"
              error={!!errors.hppPerPortion}
              className="mt-1"
              {...register("hppPerPortion", { valueAsNumber: true })}
            />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="flex-1">
              <Label htmlFor="cost-period">Periode biaya tetap</Label>
              <Select
                id="cost-period"
                value={costPeriod}
                onChange={(e) => {
                  const period = e.target.value as CostPeriod;
                  setCostPeriod(period);
                  setValue(
                    "fixedCostsTotal",
                    Math.round(computeFixedCostsTotal(operationalCosts, period))
                  );
                }}
                className="mt-1"
              >
                <option value="daily">Harian</option>
                <option value="weekly">Mingguan</option>
                <option value="monthly">Bulanan</option>
              </Select>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={syncFixedCosts}
            >
              Ambil dari biaya operasional
            </Button>
          </div>
          <Input
            id="fixedCostsTotal"
            type="number"
            min={0}
            inputMode="numeric"
            className="mt-2"
            {...register("fixedCostsTotal", { valueAsNumber: true })}
          />
          <p className="mt-1 text-xs text-gray-500">
            Total operasional ({costPeriod}): {formatRupiah(fixedFromOps)}
          </p>
        </div>

        <div>
          <Label htmlFor="unitsSoldMtd">
            Unit terjual (periode yang sama)
          </Label>
          <Input
            id="unitsSoldMtd"
            type="number"
            min={0}
            inputMode="numeric"
            className="mt-1"
            {...register("unitsSoldMtd", { valueAsNumber: true })}
          />
        </div>

        {contributionWarning && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
            Harga jual harus lebih besar dari HPP agar BEP dapat dihitung.
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
            <p className="text-xs text-gray-500">Kontribusi margin</p>
            <p className="text-lg font-bold text-gray-900">
              {formatRupiah(bep.contributionMargin)}
            </p>
            <p className="text-[10px] text-gray-400">per porsi</p>
          </div>
          <div className="rounded-xl border border-brand-100 bg-brand-50 p-4">
            <p className="text-xs text-brand-700">BEP (unit)</p>
            <p className="text-lg font-bold text-brand-900">
              {isFinite(bep.bepUnits)
                ? formatNumber(bep.bepUnits)
                : "—"}
            </p>
            <p className="text-[10px] text-brand-600">
              porsi untuk impas
            </p>
          </div>
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 sm:col-span-2">
            <p className="text-xs text-gray-500">BEP (omzet)</p>
            <p className="text-xl font-bold text-gray-900">
              {isFinite(bep.bepRevenue)
                ? formatRupiah(bep.bepRevenue)
                : "—"}
            </p>
          </div>
        </div>

        {isFinite(bep.bepUnits) && bep.bepUnits > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="flex items-center gap-1 font-medium text-gray-700">
                <TrendingUp className="h-4 w-4 text-brand-600" />
                Progres menuju BEP
              </span>
              <span className="font-semibold text-brand-700">
                {formatNumber(progress, 1)}%
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  progress >= 100 ? "bg-green-500" : "bg-brand-500"
                )}
                style={{ width: `${Math.min(100, progress)}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {formatNumber(unitsSoldMtd)} / {formatNumber(bep.bepUnits)} porsi
            </p>
          </div>
        )}

        {operationalCosts.length > 0 && (
          <div className="rounded-xl border border-dashed border-gray-200 p-3">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
              Biaya operasional aktif
            </p>
            <ul className="space-y-1 text-sm text-gray-700">
              {operationalCosts.map((cost) => (
                <li
                  key={cost.id}
                  className="flex justify-between gap-2"
                >
                  <span>{cost.label}</span>
                  <span className="shrink-0 text-gray-500">
                    {formatRupiah(cost.amount)} / {cost.period_type}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </Card>
  );
}
