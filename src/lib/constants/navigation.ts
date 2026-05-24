import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Calculator,
  BarChart3,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Penjualan", href: "/penjualan", icon: ShoppingCart },
  { label: "Inventaris", href: "/inventaris", icon: Package },
  { label: "HPP & BEP", href: "/hpp-bep", icon: Calculator },
  { label: "Laporan", href: "/laporan", icon: BarChart3 },
];
