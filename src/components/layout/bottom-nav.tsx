"use client";

import { NAV_ITEMS } from "@/lib/constants/navigation";
import { NavLink } from "@/components/layout/nav-link";

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur-md lg:hidden safe-area-pb">
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} variant="bottom" />
        ))}
      </div>
    </nav>
  );
}
