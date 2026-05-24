"use client";

import Link from "next/link";
import { Flame } from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants/navigation";
import { NavLink } from "@/components/layout/nav-link";

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-gray-200 bg-white lg:flex">
      <div className="flex h-16 items-center gap-2.5 border-b border-gray-100 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-mercon text-white">
          <Flame className="h-5 w-5" />
        </div>
        <div>
          <Link href="/dashboard" className="block text-sm font-bold text-gray-900">
            Ceker Bowl
          </Link>
          <p className="text-xs text-mercon font-semibold">Mercon</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} variant="sidebar" />
        ))}
      </nav>

      <div className="border-t border-gray-100 p-4">
        <p className="text-xs text-gray-400">
          Dashboard bisnis · Mobile ready
        </p>
      </div>
    </aside>
  );
}
