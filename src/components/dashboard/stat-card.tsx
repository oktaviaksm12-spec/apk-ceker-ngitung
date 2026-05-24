import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  accent?: "brand" | "mercon" | "green" | "blue";
}

const accentMap = {
  brand: {
    bg: "bg-brand-50",
    icon: "text-brand-600",
    ring: "ring-brand-100",
  },
  mercon: {
    bg: "bg-mercon-light",
    icon: "text-mercon",
    ring: "ring-red-100",
  },
  green: {
    bg: "bg-green-50",
    icon: "text-green-600",
    ring: "ring-green-100",
  },
  blue: {
    bg: "bg-blue-50",
    icon: "text-blue-600",
    ring: "ring-blue-100",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "brand",
}: StatCardProps) {
  const styles = accentMap[accent];

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm ring-1 ring-gray-50 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            {title}
          </p>
          <p className="mt-1 truncate text-xl font-bold text-gray-900 sm:text-2xl">
            {value}
          </p>
          {subtitle && (
            <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-4",
            styles.bg,
            styles.icon,
            styles.ring
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
