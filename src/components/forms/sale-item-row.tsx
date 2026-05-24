"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import {
  type Control,
  type FieldErrors,
  useWatch,
  Controller,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { formatRupiah } from "@/lib/utils/format";
import type { Product } from "@/types";
import type { SaleFormValues } from "./sale-form";

interface SaleItemRowProps {
  index: number;
  control: Control<SaleFormValues>;
  errors: FieldErrors<SaleFormValues>;
  products: Product[];
  canRemove: boolean;
  onRemove: () => void;
  onProductChange: (index: number, productId: string) => void;
}

export function SaleItemRow({
  index,
  control,
  errors,
  products,
  canRemove,
  onRemove,
  onProductChange,
}: SaleItemRowProps) {
  const quantity = useWatch({ control, name: `items.${index}.quantity` }) ?? 1;
  const unitPrice =
    useWatch({ control, name: `items.${index}.unitPrice` }) ?? 0;
  const subtotal = quantity * unitPrice;

  const itemErrors = errors.items?.[index];

  return (
    <div className="relative rounded-2xl border border-gray-100 bg-gray-50/80 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Item #{index + 1}
        </span>
        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onRemove}
            className="h-8 w-8 text-gray-400 hover:text-red-600"
            aria-label="Hapus item"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor={`items.${index}.productId`}>Produk</Label>
          <Controller
            name={`items.${index}.productId`}
            control={control}
            render={({ field }) => (
              <Select
                id={`items.${index}.productId`}
                value={field.value}
                onChange={(e) => {
                  field.onChange(e.target.value);
                  onProductChange(index, e.target.value);
                }}
                error={!!itemErrors?.productId}
              >
                <option value="">Pilih produk…</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            )}
          />
          {itemErrors?.productId && (
            <p className="mt-1 text-xs text-red-600">
              {itemErrors.productId.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor={`items.${index}.quantity`}>Jumlah</Label>
            <div className="flex items-center gap-2">
              <Controller
                name={`items.${index}.quantity`}
                control={control}
                render={({ field }) => (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-11 w-11 shrink-0"
                      onClick={() =>
                        field.onChange(Math.max(1, (field.value ?? 1) - 1))
                      }
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      id={`items.${index}.quantity`}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={9999}
                      className="text-center"
                      error={!!itemErrors?.quantity}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const val = e.target.valueAsNumber;
                        field.onChange(
                          Number.isNaN(val) ? "" : Math.max(1, Math.floor(val))
                        );
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-11 w-11 shrink-0"
                      onClick={() => field.onChange((field.value ?? 1) + 1)}
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </>
                )}
              />
            </div>
            {itemErrors?.quantity && (
              <p className="mt-1 text-xs text-red-600">
                {itemErrors.quantity.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor={`items.${index}.unitPrice`}>Harga / unit</Label>
            <Controller
              name={`items.${index}.unitPrice`}
              control={control}
              render={({ field }) => (
                <Input
                  id={`items.${index}.unitPrice`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  placeholder="0"
                  error={!!itemErrors?.unitPrice}
                  value={field.value ?? ""}
                  onChange={(e) => {
                    const val = e.target.valueAsNumber;
                    field.onChange(Number.isNaN(val) ? 0 : val);
                  }}
                />
              )}
            />
            {itemErrors?.unitPrice && (
              <p className="mt-1 text-xs text-red-600">
                {itemErrors.unitPrice.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 ring-1 ring-gray-100">
          <span className="text-sm text-gray-500">Subtotal</span>
          <span className="text-sm font-bold text-brand-700">
            {formatRupiah(subtotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
