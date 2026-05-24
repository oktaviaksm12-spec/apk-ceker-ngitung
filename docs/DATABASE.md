# Skema Database — Ceker Bowl Mercon

## Stack
- **Database:** PostgreSQL via [Supabase](https://supabase.com)
- **Relasi utama:** Produk → Resep (BOM) → Bahan Baku ↔ Pergerakan Stok ↔ Penjualan

## Diagram Relasi

```mermaid
erDiagram
    products ||--o{ product_recipes : "membutuhkan"
    raw_materials ||--o{ product_recipes : "digunakan di"
    raw_materials ||--o{ inventory_movements : "memiliki"
    sales ||--o{ sale_items : "berisi"
    products ||--o{ sale_items : "terjual sebagai"
    sales ||--o{ inventory_movements : "memicu usage"
    operational_costs }o--|| business_settings : "input BEP"
```

## Tabel

| Tabel | Fungsi |
|-------|--------|
| `products` | Menu jualan (nama, harga jual) |
| `raw_materials` | Bahan baku + stok + threshold alert |
| `product_recipes` | BOM: gramasi bahan per 1 porsi |
| `inventory_movements` | Audit trail stok masuk/keluar |
| `sales` | Header transaksi harian |
| `sale_items` | Detail item per transaksi |
| `operational_costs` | Biaya tetap (gas, transport, dll) |
| `business_settings` | Key-value pengaturan |
| `bep_snapshots` | Riwayat perhitungan BEP |

## View (query siap pakai)

| View | Digunakan di |
|------|----------------|
| `v_dashboard_today` | Dashboard — pendapatan & unit hari ini |
| `v_critical_stock` | Alert stok Ceker & Nasi |
| `v_weekly_sales_trend` | Grafik Recharts mingguan |
| `v_product_hpp` | Kalkulator HPP per menu |

## Rumus Bisnis

### HPP per Porsi
```
HPP = Σ (quantity_per_unit × unit_cost)  untuk semua bahan di product_recipes
```
Diimplementasi sebagai fungsi SQL: `calculate_product_hpp(product_id)`.

### BEP (Break Even Point)
```
Contribution Margin = Harga Jual Rata-rata − HPP rata-rata per porsi
Biaya Tetap Bulanan = Σ operational_costs (amount)
BEP (unit) = Biaya Tetap ÷ Contribution Margin
BEP (rupiah) = BEP (unit) × Harga Jual Rata-rata
Progress % = (Unit terjual MTD ÷ BEP unit) × 100
```

### Relasi Stok ↔ Penjualan
Saat `sale_items` di-insert, trigger `trg_sale_items_deduct_stock`:
1. Baca resep produk dari `product_recipes`
2. Kurangi `raw_materials.current_stock`
3. Insert baris `inventory_movements` type `usage` dengan `sale_id`

## Cara Deploy ke Supabase

1. Buat project di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** → jalankan berurutan:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_data.sql`
   - `supabase/migrations/003_sale_stock_trigger.sql`
3. Salin URL & anon key ke `.env.local`

## Index & Performa

- `sales.sale_date` — filter dashboard harian
- `sale_items.sale_id` — join detail transaksi
- View materialized bisa ditambah nanti jika data > 10rb transaksi/bulan
