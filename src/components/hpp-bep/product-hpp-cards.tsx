"use client";

import { useState } from "react";
import { ChevronDown, Package } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DEMO_PRODUCT_RECIPES,
  type DemoRecipeRow,
} from "@/lib/constants/demo-hpp-bep";
import { DEMO_PRODUCTS } from "@/lib/constants/products";
import { formatNumber, formatRupiah } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { ProductHpp } from "@/types";

interface ProductHppCardsProps {
  products: ProductHpp[];
}

function getRecipeRows(productId: string): DemoRecipeRow[] {
  const product = DEMO_PRODUCTS.find((p) => p.id === productId);
  if (!product) return [];
  return DEMO_PRODUCT_RECIPES[product.slug] ?? [];
}

export function ProductHppCards({ products }: ProductHppCardsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    products[0]?.product_id ?? null
  );

  if (!products.length) {
    return (
      <Card>
        <p className="text-sm text-gray-500">Belum ada data produk aktif.</p>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5 text-brand-600" />
          HPP per Produk
        </CardTitle>
        <p className="text-sm text-gray-500">
          Harga pokok dihitung dari resep bahan baku × harga satuan.
        </p>
      </CardHeader>

      <div className="space-y-3">
        {products.map((product) => {
          const isOpen = expandedId === product.product_id;
          const recipe = getRecipeRows(product.product_id);
          const marginOk = product.gross_margin_per_portion > 0;

          return (
            <div
              key={product.product_id}
              className="overflow-hidden rounded-xl border border-gray-100"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedId(isOpen ? null : product.product_id)
                }
                className="flex w-full items-start justify-between gap-3 bg-gray-50/80 px-4 py-3 text-left transition-colors hover:bg-gray-50"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900">
                    {product.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Jual {formatRupiah(product.selling_price)} · HPP{" "}
                    {formatRupiah(product.hpp_per_portion)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "rounded-lg px-2 py-1 text-xs font-semibold",
                      marginOk
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    )}
                  >
                    {formatNumber(product.margin_percent, 1)}%
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-gray-400 transition-transform",
                      isOpen && "rotate-180"
                    )}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-gray-100 px-4 py-3">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left text-gray-500">
                        <th className="pb-2 font-medium">Bahan</th>
                        <th className="pb-2 font-medium">Qty</th>
                        <th className="pb-2 text-right font-medium">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {recipe.map((row) => {
                        const subtotal =
                          row.quantityPerUnit * row.unitCost;
                        return (
                          <tr key={row.materialName}>
                            <td className="py-2 text-gray-800">
                              {row.materialName}
                              <span className="block text-[10px] text-gray-400">
                                {row.unit}
                              </span>
                            </td>
                            <td className="py-2 text-gray-600">
                              {formatNumber(row.quantityPerUnit, row.unit === "gram" ? 0 : 1)}{" "}
                              × {formatRupiah(row.unitCost)}
                            </td>
                            <td className="py-2 text-right font-medium text-gray-900">
                              {formatRupiah(subtotal)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-gray-100 pt-3 text-xs sm:grid-cols-3">
                    <div>
                      <dt className="text-gray-500">Total HPP</dt>
                      <dd className="font-semibold text-gray-900">
                        {formatRupiah(product.hpp_per_portion)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">Margin kotor</dt>
                      <dd className="font-semibold text-green-700">
                        {formatRupiah(product.gross_margin_per_portion)}
                      </dd>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <dt className="text-gray-500">% Margin</dt>
                      <dd className="font-semibold text-gray-900">
                        {formatNumber(product.margin_percent, 1)}%
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
