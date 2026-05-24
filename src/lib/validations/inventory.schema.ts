import { z } from "zod";

export const updateStockSchema = z.object({
  rawMaterialId: z.string().uuid(),
  quantity: z
    .number()
    .positive("Kuantitas harus lebih dari 0")
    .max(1_000_000, "Kuantitas terlalu besar"),
  movementType: z.enum(["purchase", "adjustment", "waste"]),
  unitCost: z.number().min(0).optional(),
  referenceNote: z.string().max(300).optional(),
});

export const updateRawMaterialSchema = z.object({
  name: z.string().min(2).max(100),
  unit: z.string().min(1).max(20),
  unitCost: z.number().min(0).max(10_000_000),
  minStock: z.number().min(0),
  alertThreshold: z.number().min(0),
  isCritical: z.boolean().default(false),
});

export type UpdateStockInput = z.infer<typeof updateStockSchema>;
export type UpdateRawMaterialInput = z.infer<typeof updateRawMaterialSchema>;
