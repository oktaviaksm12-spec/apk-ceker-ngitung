import { z } from "zod";

export const saleItemSchema = z.object({
  productId: z.string().uuid("Produk tidak valid"),
  quantity: z
    .number({ invalid_type_error: "Jumlah harus angka" })
    .int("Jumlah harus bilangan bulat")
    .min(1, "Minimal 1 unit")
    .max(9999, "Maksimal 9999 unit"),
  unitPrice: z
    .number({ invalid_type_error: "Harga harus angka" })
    .min(0, "Harga tidak boleh negatif")
    .max(10_000_000, "Harga terlalu besar"),
});

export const createSaleSchema = z.object({
  soldAt: z.coerce.date().optional(),
  notes: z.string().max(500).optional(),
  items: z
    .array(saleItemSchema)
    .min(1, "Minimal 1 item penjualan")
    .max(50, "Maksimal 50 item per transaksi"),
});

export type CreateSaleInput = z.infer<typeof createSaleSchema>;
export type SaleItemInput = z.infer<typeof saleItemSchema>;
