"use client";

import { useState, useCallback, useMemo } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, ShoppingBag, CheckCircle2, AlertCircle } from "lucide-react";
import { createSaleAction } from "@/app/actions/sales";
import { createSaleSchema } from "@/lib/validations/sale.schema";
import { SaleItemRow } from "@/components/forms/sale-item-row";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/utils/format";
import type { Product } from "@/types";
import { z } from "zod";

const saleFormSchema = createSaleSchema.extend({
  items: z
    .array(
      z.object({
        productId: z
          .string()
          .min(1, "Pilih produk terlebih dahulu")
          .uuid("Produk tidak valid"),
        quantity: z.coerce
          .number()
          .int("Jumlah harus bilangan bulat")
          .min(1, "Minimal 1 unit")
          .max(9999, "Maksimal 9999 unit"),
        unitPrice: z.coerce
          .number()
          .min(0, "Harga tidak boleh negatif")
          .max(10_000_000, "Harga terlalu besar"),
      })
    )
    .min(1, "Minimal 1 item penjualan"),
});

export type SaleFormValues = z.infer<typeof saleFormSchema>;

const emptyItem = {
  productId: "",
  quantity: 1,
  unitPrice: 0,
};

interface SaleFormProps {
  products: Product[];
}

export function SaleForm({ products }: SaleFormProps) {
  const [submitState, setSubmitState] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [feedbackMessage, setFeedbackMessage] = useState("");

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
  } = useForm<SaleFormValues>({
    resolver: zodResolver(saleFormSchema),
    defaultValues: {
      soldAt: new Date().toISOString().slice(0, 16) as any,
      notes: "",
      items: [{ ...emptyItem }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = watch("items");

  const { totalUnits, totalAmount } = useMemo(() => {
    let units = 0;
    let amount = 0;
    for (const item of watchedItems ?? []) {
      const qty = Number(item?.quantity) || 0;
      const price = Number(item?.unitPrice) || 0;
      units += qty;
      amount += qty * price;
    }
    return { totalUnits: units, totalAmount: amount };
  }, [watchedItems]);

  const handleProductChange = useCallback(
    (index: number, productId: string) => {
      const product = productMap.get(productId);
      if (product) {
        setValue(`items.${index}.unitPrice`, product.selling_price, {
          shouldValidate: true,
        });
      }
    },
    [productMap, setValue]
  );

  const onSubmit = async (data: SaleFormValues) => {
    setSubmitState("loading");
    setFeedbackMessage("");

    const result = await createSaleAction({
      soldAt: data.soldAt ? new Date(data.soldAt) : undefined,
      notes: data.notes || undefined,
      items: data.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    });

    if (result.success) {
      setSubmitState("success");
      setFeedbackMessage("Transaksi berhasil dicatat!");
      reset({
        soldAt: new Date().toISOString().slice(0, 16),
        notes: "",
        items: [{ ...emptyItem }],
      });
      setTimeout(() => setSubmitState("idle"), 4000);
      return;
    }

    setSubmitState("error");
    setFeedbackMessage(result.error);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="pb-32 lg:pb-8">
      {submitState === "success" && (
        <div
          role="status"
          className="mb-4 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-green-800"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">{feedbackMessage}</p>
        </div>
      )}

      {submitState === "error" && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">{feedbackMessage}</p>
        </div>
      )}

      <Card className="mb-4">
        <CardHeader className="mb-0">
          <CardTitle>Detail Transaksi</CardTitle>
        </CardHeader>
        <div className="mt-4 space-y-4">
          <div>
            <Label htmlFor="soldAt">Waktu penjualan</Label>
            <Input
              id="soldAt"
              type="datetime-local"
              error={!!errors.soldAt}
              {...register("soldAt")}
            />
            {errors.soldAt && (
              <p className="mt-1 text-xs text-red-600">
                {errors.soldAt.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="notes">Catatan (opsional)</Label>
            <Textarea
              id="notes"
              placeholder="Contoh: pesanan via WhatsApp, bayar tunai…"
              error={!!errors.notes}
              {...register("notes")}
            />
            {errors.notes && (
              <p className="mt-1 text-xs text-red-600">
                {errors.notes.message}
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Item Penjualan</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ ...emptyItem })}
          disabled={fields.length >= 50}
        >
          <Plus className="h-4 w-4" />
          Tambah Item
        </Button>
      </div>

      {errors.items?.root && (
        <p className="mb-3 text-sm text-red-600">{errors.items.root.message}</p>
      )}
      {typeof errors.items?.message === "string" && (
        <p className="mb-3 text-sm text-red-600">{errors.items.message}</p>
      )}

      <div className="space-y-3">
        {fields.map((field, index) => (
          <SaleItemRow
            key={field.id}
            index={index}
            control={control}
            errors={errors}
            products={products}
            canRemove={fields.length > 1}
            onRemove={() => remove(index)}
            onProductChange={handleProductChange}
          />
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-16 z-40 border-t border-gray-200 bg-white/95 px-4 py-4 backdrop-blur-sm safe-area-pb lg:bottom-0 lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
        <div className="mx-auto max-w-lg lg:max-w-none">
          <div className="mb-3 flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <ShoppingBag className="h-4 w-4 text-brand-600" />
              <span>
                {totalUnits} unit · {fields.length} item
              </span>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Total</p>
              <p className="text-lg font-bold text-brand-700">
                {formatRupiah(totalAmount)}
              </p>
            </div>
          </div>
          <Button
            type="submit"
            variant="secondary"
            size="lg"
            className="w-full"
            isLoading={submitState === "loading"}
            disabled={submitState === "loading"}
          >
            Simpan Penjualan
          </Button>
        </div>
      </div>
    </form>
  );
}
