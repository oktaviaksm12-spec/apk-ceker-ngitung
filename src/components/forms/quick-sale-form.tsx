"use client";

import { useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Zap, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { createSaleAction } from "@/app/actions/sales";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { formatRupiah } from "@/lib/utils/format";
import type { Product } from "@/types";

const quickSaleSchema = z.object({
  productId: z
    .string()
    .min(1, "Pilih produk")
    .uuid("Produk tidak valid"),
  quantity: z.coerce.number().int().min(1).max(999),
  unitPrice: z.coerce.number().min(0).max(10_000_000),
});

type QuickSaleValues = z.infer<typeof quickSaleSchema>;

interface QuickSaleFormProps {
  products: Product[];
}

export function QuickSaleForm({ products }: QuickSaleFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<QuickSaleValues>({
    resolver: zodResolver(quickSaleSchema),
    defaultValues: { productId: "", quantity: 1, unitPrice: 0 },
  });

  const productId = watch("productId");
  const quantity = watch("quantity") || 0;
  const unitPrice = watch("unitPrice") || 0;
  const total = quantity * unitPrice;

  const onSubmit = async (data: QuickSaleValues) => {
    setStatus("loading");
    setMessage("");

    const result = await createSaleAction({
      items: [
        {
          productId: data.productId,
          quantity: data.quantity,
          unitPrice: data.unitPrice,
        },
      ],
    });

    if (result.success) {
      setStatus("success");
      setMessage("Transaksi tercatat!");
      reset({ productId: "", quantity: 1, unitPrice: 0 });
      setTimeout(() => setStatus("idle"), 3000);
      return;
    }

    setStatus("error");
    setMessage(result.error);
  };

  return (
    <Card>
      <CardHeader className="mb-3 flex flex-row items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-mercon" />
          Catat Penjualan Cepat
        </CardTitle>
        <Link
          href="/penjualan"
          className="text-xs font-medium text-brand-600 hover:underline"
        >
          Form lengkap →
        </Link>
      </CardHeader>

      {status === "success" && (
        <div className="mb-3 flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message}
        </div>
      )}
      {status === "error" && (
        <div className="mb-3 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <Label htmlFor="quick-product">Produk</Label>
          <Controller
            name="productId"
            control={control}
            render={({ field }) => (
              <Select
                id="quick-product"
                value={field.value}
                onChange={(e) => {
                  field.onChange(e.target.value);
                  const p = productMap.get(e.target.value);
                  if (p) setValue("unitPrice", p.selling_price);
                }}
                error={!!errors.productId}
              >
                <option value="">Pilih menu…</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            )}
          />
          {errors.productId && (
            <p className="mt-1 text-xs text-red-600">
              {errors.productId.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="quick-qty">Jumlah porsi</Label>
            <Input
              id="quick-qty"
              type="number"
              min={1}
              inputMode="numeric"
              error={!!errors.quantity}
              {...register("quantity")}
            />
          </div>
          <div>
            <Label htmlFor="quick-price">Harga / porsi</Label>
            <Input
              id="quick-price"
              type="number"
              min={0}
              inputMode="numeric"
              error={!!errors.unitPrice}
              {...register("unitPrice")}
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-brand-50 px-3 py-2.5">
          <span className="text-sm text-gray-600">Total</span>
          <span className="font-bold text-brand-700">
            {formatRupiah(total)}
          </span>
        </div>

        <Button
          type="submit"
          className="w-full"
          isLoading={status === "loading"}
          disabled={!productId}
        >
          Simpan Transaksi
        </Button>
      </form>
    </Card>
  );
}
