import { Package } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import type { CriticalStock, StockAlertLevel } from "@/types";

interface StockStatusCardProps {
  items: CriticalStock[];
}

const statusConfig: Record<
  StockAlertLevel,
  { label: string; dot: string; badge: string; text: string }
> = {
  ok: {
    label: "Aman",
    dot: "bg-green-500",
    badge: "bg-green-50 text-green-700 ring-green-200",
    text: "text-green-700",
  },
  low: {
    label: "Menipis",
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    text: "text-amber-700",
  },
  critical: {
    label: "Kritis",
    dot: "bg-red-500",
    badge: "bg-red-50 text-red-700 ring-red-200",
    text: "text-red-700",
  },
};

export function StockStatusCard({ items }: StockStatusCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="mb-3 flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Package className="h-4 w-4 text-brand-600" />
          Status Stok Bahan
        </CardTitle>
        <div className="flex items-center gap-3 text-[10px] text-gray-500">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Aman
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Menipis
          </span>
        </div>
      </CardHeader>

      <ul className="space-y-3">
        {items.map((item) => {
          const config = statusConfig[item.status];
          const isLow = item.status === "low" || item.status === "critical";

          return (
            <li
              key={item.id}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5",
                isLow ? "bg-red-50/60 ring-1 ring-red-100" : "bg-gray-50"
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">
                  {item.name}
                </p>
                <p className="text-xs text-gray-500">
                  Stok:{" "}
                  <span className={cn("font-semibold", config.text)}>
                    {formatNumber(item.current_stock)}{" "}
                    {item.unit}
                  </span>
                  {" · "}
                  Ambang: {formatNumber(item.alert_threshold)} {item.unit}
                </p>
              </div>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
                  config.badge
                )}
              >
                <span
                  className={cn("h-2 w-2 rounded-full", config.dot)}
                  aria-hidden
                />
                {config.label}
              </span>
            </li>
          );
        })}
      </ul>

      {items.length === 0 && (
        <p className="py-4 text-center text-sm text-gray-500">
          Tidak ada bahan utama terdaftar.
        </p>
      )}
    </Card>
  );
}
