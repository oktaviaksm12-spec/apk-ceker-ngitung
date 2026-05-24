"use client";

import { useMemo, useState } from "react";
import { Calculator, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  calculateGrossMargin,
  calculateHppPerPortion,
  calculateMarginPercent,
  type RecipeLine,
} from "@/lib/calculations/hpp";
import { formatNumber, formatRupiah } from "@/lib/utils/format";

interface RecipeRowState {
  id: string;
  name: string;
  quantity: string;
  unitCost: string;
}

function newRow(): RecipeRowState {
  return {
    id: crypto.randomUUID(),
    name: "",
    quantity: "1",
    unitCost: "0",
  };
}

const defaultRows: RecipeRowState[] = [
  { id: "1", name: "Bahan utama", quantity: "120", unitCost: "45" },
  { id: "2", name: "Nasi porsi", quantity: "1", unitCost: "3500" },
];

export function HppRecipeCalculator() {
  const [sellingPrice, setSellingPrice] = useState("15000");
  const [rows, setRows] = useState<RecipeRowState[]>(defaultRows);

  const result = useMemo(() => {
    const lines: RecipeLine[] = rows
      .map((r) => ({
        quantityPerUnit: parseFloat(r.quantity) || 0,
        unitCost: parseFloat(r.unitCost) || 0,
      }))
      .filter((l) => l.quantityPerUnit > 0);

    const price = parseFloat(sellingPrice) || 0;
    const hpp = calculateHppPerPortion(lines);

    return {
      hpp,
      margin: calculateGrossMargin(price, hpp),
      marginPercent: calculateMarginPercent(price, hpp),
      lines: rows.map((r) => ({
        name: r.name || "Bahan",
        subtotal:
          (parseFloat(r.quantity) || 0) * (parseFloat(r.unitCost) || 0),
      })),
    };
  }, [rows, sellingPrice]);

  const updateRow = (id: string, patch: Partial<RecipeRowState>) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const addRow = () => setRows((prev) => [...prev, newRow()]);

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((r) => r.id !== id)));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-mercon" />
          Kalkulator HPP Manual
        </CardTitle>
        <p className="text-sm text-gray-500">
          Simulasikan resep: jumlah bahan × harga satuan per porsi.
        </p>
      </CardHeader>

      <div className="space-y-4">
        <div>
          <Label htmlFor="manual-selling-price">Harga jual (Rp)</Label>
          <Input
            id="manual-selling-price"
            type="number"
            min={0}
            inputMode="numeric"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
            className="mt-1"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Bahan baku</Label>
            <Button type="button" variant="outline" size="sm" onClick={addRow}>
              <Plus className="mr-1 h-4 w-4" />
              Baris
            </Button>
          </div>

          {rows.map((row) => (
            <div
              key={row.id}
              className="grid grid-cols-12 gap-2 rounded-xl border border-gray-100 bg-gray-50/50 p-2"
            >
              <div className="col-span-12 sm:col-span-4">
                <Input
                  placeholder="Nama bahan"
                  value={row.name}
                  onChange={(e) =>
                    updateRow(row.id, { name: e.target.value })
                  }
                  className="h-10 text-sm"
                />
              </div>
              <div className="col-span-5 sm:col-span-3">
                <Input
                  type="number"
                  min={0}
                  step="any"
                  placeholder="Qty"
                  value={row.quantity}
                  onChange={(e) =>
                    updateRow(row.id, { quantity: e.target.value })
                  }
                  className="h-10 text-sm"
                />
              </div>
              <div className="col-span-5 sm:col-span-3">
                <Input
                  type="number"
                  min={0}
                  step="any"
                  placeholder="Harga satuan"
                  value={row.unitCost}
                  onChange={(e) =>
                    updateRow(row.id, { unitCost: e.target.value })
                  }
                  className="h-10 text-sm"
                />
              </div>
              <div className="col-span-2 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                  aria-label="Hapus baris"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-brand-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
            Hasil per porsi
          </p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <p className="text-xs text-gray-600">HPP</p>
              <p className="text-lg font-bold text-gray-900">
                {formatRupiah(result.hpp)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Margin</p>
              <p className="text-lg font-bold text-green-700">
                {formatRupiah(result.margin)}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-gray-600">% Margin</p>
              <p className="text-lg font-bold text-gray-900">
                {formatNumber(result.marginPercent, 1)}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
