export type CostPeriod = "daily" | "weekly" | "monthly";

export interface OperationalCostLine {
  amount: number;
  periodType: CostPeriod;
}

/** Normalisasi biaya ke periode target (asumsi 30 hari/bulan). */
export function normalizeCostToPeriod(
  amount: number,
  from: CostPeriod,
  to: CostPeriod
): number {
  const daily =
    from === "daily"
      ? amount
      : from === "weekly"
        ? amount / 7
        : amount / 30;

  if (to === "daily") return daily;
  if (to === "weekly") return daily * 7;
  return daily * 30;
}

export function sumOperationalCosts(
  costs: OperationalCostLine[],
  targetPeriod: CostPeriod
): number {
  return costs.reduce(
    (sum, line) =>
      sum + normalizeCostToPeriod(line.amount, line.periodType, targetPeriod),
    0
  );
}

export interface OperationalCostRow {
  amount: number;
  period_type: CostPeriod;
}

export function computeFixedCostsTotal(
  costs: OperationalCostRow[],
  period: CostPeriod
): number {
  return sumOperationalCosts(
    costs.map((c) => ({ amount: c.amount, periodType: c.period_type })),
    period
  );
}
