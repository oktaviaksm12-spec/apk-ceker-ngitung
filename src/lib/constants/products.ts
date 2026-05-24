import type { Product } from "@/types";

/** Data demo saat Supabase belum dikonfigurasi */
export const DEMO_PRODUCTS: Product[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Ceker Bowl Tanpa Tulang Nasi Daun Jeruk",
    slug: "ceker-bowl-tanpa-tulang-nasi-daun-jeruk",
    selling_price: 15000,
    is_active: true,
    description: "Ceker tanpa tulang, nasi putih daun jeruk",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    name: "Ceker Bowl Bakso Mercon Nasi Daun Jeruk",
    slug: "ceker-bowl-bakso-mercon-nasi-daun-jeruk",
    selling_price: 17000,
    is_active: true,
    description: "Ceker tanpa tulang, bakso mercon, nasi putih daun jeruk",
  },
];
