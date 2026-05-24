# Ceker Bowl Mercon — Web Dashboard

Dashboard manajemen bisnis untuk **Ceker Bowl Mercon**: penjualan harian, HPP otomatis, inventaris, dan analisis BEP.

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Validasi | Zod + React Hook Form |
| Grafik | Recharts |
| Icons | Lucide React |

## Struktur Folder

```
apk ceker/
├── docs/
│   └── DATABASE.md          # Dokumentasi skema & relasi
├── supabase/
│   └── migrations/          # SQL schema, seed, triggers
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── (dashboard)/     # Route group dashboard
│   │       ├── layout.tsx
│   │       ├── dashboard/     # Ringkasan hari ini
│   │       ├── penjualan/    # Input transaksi
│   │       ├── inventaris/   # Stok bahan baku
│   │       ├── hpp-bep/      # Kalkulator HPP & BEP
│   │       └── laporan/      # Grafik tren mingguan
│   ├── components/
│   │   ├── ui/               # Button, Input, Card, dll
│   │   ├── layout/           # Sidebar, Header, Nav mobile
│   │   ├── dashboard/        # Stat cards, stock alerts
│   │   ├── forms/            # Form penjualan & inventaris
│   │   └── charts/           # Recharts wrappers
│   ├── hooks/                # Custom React hooks
│   ├── lib/
│   │   ├── supabase/         # Client & server Supabase
│   │   ├── calculations/     # HPP & BEP (pure functions)
│   │   ├── validations/      # Zod schemas
│   │   └── utils/            # formatRupiah, cn, dll
│   ├── services/             # Data access layer
│   └── types/                # TypeScript interfaces
├── .env.example
├── package.json
└── README.md
```

## Memulai

### 1. Install dependensi

```bash
npm install
```

### 2. Setup Supabase

1. Buat project di [supabase.com](https://supabase.com)
2. Jalankan migration SQL berurutan di **SQL Editor**:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_data.sql`
   - `supabase/migrations/003_sale_stock_trigger.sql`
3. Salin URL & anon key ke `.env.local` (lihat `.env.example`)

### 3. Jalankan dev server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## Fitur (Roadmap)

- [x] Struktur folder modular
- [x] Skema database + relasi stok ↔ penjualan
- [x] Validasi Zod (penjualan, inventaris, BEP)
- [x] Fungsi kalkulasi HPP & BEP
- [ ] UI Dashboard mobile-friendly
- [ ] Form input penjualan
- [ ] Manajemen inventaris + alert
- [ ] Grafik laporan mingguan (Recharts)
- [ ] Autentikasi Supabase Auth

## Dokumentasi Database

Lihat [docs/DATABASE.md](./docs/DATABASE.md) untuk diagram ER, rumus HPP/BEP, dan penjelasan trigger stok.
