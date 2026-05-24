import { z } from "zod";

export const operationalCostSchema = z.object({
  label: z.string().min(2, "Label minimal 2 karakter").max(100),
  amount: z
    .number()
    .min(0, "Biaya tidak boleh negatif")
    .max(100_000_000, "Nominal terlalu besar"),
  periodType: z.enum(["daily", "weekly", "monthly"]),
});

export const bepCalculatorSchema = z.object({
  avgSellingPrice: z.number().min(1, "Harga jual harus > 0"),
  hppPerPortion: z.number().min(0, "HPP tidak boleh negatif"),
  fixedCostsTotal: z.number().min(0, "Biaya tetap tidak boleh negatif"),
  unitsSoldMtd: z.number().int().min(0).default(0),
});

export type OperationalCostInput = z.infer<typeof operationalCostSchema>;
export type BepCalculatorInput = z.infer<typeof bepCalculatorSchema>;
