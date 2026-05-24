"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import type { NavItem } from "@/lib/constants/navigation";

interface NavLinkProps {
  item: NavItem;
  variant?: "sidebar" | "bottom";
  onClick?: () => void;
}

export function NavLink({ item, variant = "sidebar", onClick }: NavLinkProps) {
  const pathname = usePathname();
  const isActive =
    pathname === item.href ||
    (item.href !== "/dashboard" && pathname.startsWith(item.href));

  const Icon = item.icon;

  if (variant === "bottom") {
    return (
      <Link
        href={item.href}
        onClick={onClick}
        className={cn(
          "flex flex-1 flex-col items-center gap-0.5 py-1 text-[10px] font-medium transition-colors",
          isActive ? "text-brand-600" : "text-gray-500"
        )}
      >
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
            isActive ? "bg-brand-100 text-brand-600" : "text-gray-500"
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
        <span className="truncate">{item.label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-brand-50 text-brand-700"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      )}
    >
      <Icon
        className={cn(
          "h-5 w-5 shrink-0",
          isActive ? "text-brand-600" : "text-gray-400"
        )}
      />
      {item.label}
    </Link>
  );
}
