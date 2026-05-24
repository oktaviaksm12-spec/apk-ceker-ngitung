-- ============================================================
-- Ceker Bowl Mercon — Skema Database Awal
-- Stack: Supabase (PostgreSQL)
-- ============================================================

-- Ekstensi
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- ENUM
-- ------------------------------------------------------------
CREATE TYPE inventory_movement_type AS ENUM (
  'purchase',   -- stok masuk (beli bahan)
  'usage',      -- stok keluar (dipakai produksi/penjualan)
  'adjustment', -- koreksi manual
  'waste'       -- busuk/rusak
);

CREATE TYPE stock_alert_level AS ENUM ('ok', 'low', 'critical');

-- ------------------------------------------------------------
-- PRODUK (menu jualan)
-- ------------------------------------------------------------
CREATE TABLE products (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL UNIQUE,
  selling_price NUMERIC(12, 2) NOT NULL CHECK (selling_price >= 0),
  is_active     BOOLEAN NOT NULL DEFAULT true,
  description   TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- BAHAN BAKU
-- ------------------------------------------------------------
CREATE TABLE raw_materials (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL UNIQUE,
  unit            TEXT NOT NULL, -- gram, porsi, liter, dll
  unit_cost       NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  min_stock       NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
  current_stock   NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
  alert_threshold NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (alert_threshold >= 0),
  is_critical     BOOLEAN NOT NULL DEFAULT false, -- bahan utama (ceker, nasi)
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- RESEP / BOM — bahan per 1 porsi produk
-- Relasi: produk ↔ bahan baku (untuk hitung HPP otomatis)
-- ------------------------------------------------------------
CREATE TABLE product_recipes (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id       UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  raw_material_id  UUID NOT NULL REFERENCES raw_materials(id) ON DELETE RESTRICT,
  quantity_per_unit NUMERIC(12, 4) NOT NULL CHECK (quantity_per_unit > 0),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, raw_material_id)
);

-- ------------------------------------------------------------
-- PERGERAKAN STOK (audit trail)
-- Setiap penjualan otomatis membuat baris 'usage' di sini
-- ------------------------------------------------------------
CREATE TABLE inventory_movements (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  raw_material_id  UUID NOT NULL REFERENCES raw_materials(id) ON DELETE RESTRICT,
  movement_type    inventory_movement_type NOT NULL,
  quantity         NUMERIC(12, 3) NOT NULL CHECK (quantity > 0),
  unit_cost        NUMERIC(12, 2), -- harga beli saat movement_type = purchase
  reference_note   TEXT,
  sale_id          UUID, -- diisi jika movement dari penjualan (FK ditambah setelah sales)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- TRANSAKSI PENJUALAN
-- ------------------------------------------------------------
CREATE TABLE sales (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sold_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  sale_date       DATE NOT NULL DEFAULT (CURRENT_DATE AT TIME ZONE 'Asia/Jakarta')::date,
  total_amount    NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  total_units     INTEGER NOT NULL DEFAULT 0 CHECK (total_units >= 0),
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_sales_sale_date ON sales (sale_date DESC);
CREATE INDEX idx_sales_sold_at ON sales (sold_at DESC);

-- ------------------------------------------------------------
-- DETAIL ITEM PENJUALAN
-- ------------------------------------------------------------
CREATE TABLE sale_items (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sale_id      UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id   UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity     INTEGER NOT NULL CHECK (quantity > 0),
  unit_price   NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  subtotal     NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
  hpp_snapshot NUMERIC(12, 2), -- HPP per unit saat transaksi (arsip historis)
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_sale_items_sale_id ON sale_items (sale_id);
CREATE INDEX idx_sale_items_product_id ON sale_items (product_id);

-- FK inventory_movements → sales (setelah tabel sales ada)
ALTER TABLE inventory_movements
  ADD CONSTRAINT fk_inventory_movements_sale
  FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE SET NULL;

-- ------------------------------------------------------------
-- BIAYA OPERASIONAL (untuk kalkulasi BEP)
-- Bisa diatur per periode (harian/mingguan/bulanan)
-- ------------------------------------------------------------
CREATE TABLE operational_costs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  label       TEXT NOT NULL, -- sewa, gas, kemasan, dll
  amount      NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  period_type TEXT NOT NULL DEFAULT 'monthly'
    CHECK (period_type IN ('daily', 'weekly', 'monthly')),
  is_active   BOOLEAN NOT NULL DEFAULT true,
  valid_from  DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_until DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- PENGATURAN BISNIS & SNAPSHOT BEP
-- Menyimpan parameter BEP terakhir untuk dashboard real-time
-- ------------------------------------------------------------
CREATE TABLE business_settings (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key                   TEXT NOT NULL UNIQUE,
  value_numeric         NUMERIC(14, 4),
  value_text            TEXT,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bep_snapshots (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  calculated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  avg_selling_price     NUMERIC(12, 2) NOT NULL,
  hpp_per_portion       NUMERIC(12, 2) NOT NULL,
  contribution_margin   NUMERIC(12, 2) NOT NULL, -- harga jual - HPP variabel
  fixed_costs_total     NUMERIC(12, 2) NOT NULL,
  bep_units             NUMERIC(12, 2) NOT NULL, -- titik impas (unit)
  bep_revenue           NUMERIC(14, 2) NOT NULL, -- titik impas (rupiah)
  units_sold_mtd        INTEGER NOT NULL DEFAULT 0,
  revenue_mtd           NUMERIC(14, 2) NOT NULL DEFAULT 0,
  progress_percent      NUMERIC(5, 2) NOT NULL DEFAULT 0 -- % menuju BEP
);

-- ------------------------------------------------------------
-- TRIGGER: updated_at otomatis
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_raw_materials_updated_at
  BEFORE UPDATE ON raw_materials
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_operational_costs_updated_at
  BEFORE UPDATE ON operational_costs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------
-- FUNGSI: Hitung HPP per produk dari resep + harga bahan
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION calculate_product_hpp(p_product_id UUID)
RETURNS NUMERIC AS $$
  SELECT COALESCE(SUM(pr.quantity_per_unit * rm.unit_cost), 0)::NUMERIC(12, 2)
  FROM product_recipes pr
  JOIN raw_materials rm ON rm.id = pr.raw_material_id
  WHERE pr.product_id = p_product_id;
$$ LANGUAGE sql STABLE;

-- ------------------------------------------------------------
-- FUNGSI: Status stok bahan
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_stock_status(
  p_current NUMERIC,
  p_threshold NUMERIC
)
RETURNS stock_alert_level AS $$
BEGIN
  IF p_current <= 0 THEN
    RETURN 'critical';
  ELSIF p_current <= p_threshold THEN
    RETURN 'low';
  ELSE
    RETURN 'ok';
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ------------------------------------------------------------
-- VIEW: Dashboard ringkasan hari ini
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_dashboard_today AS
SELECT
  COALESCE(SUM(s.total_amount), 0) AS revenue_today,
  COALESCE(SUM(s.total_units), 0) AS units_sold_today,
  COUNT(s.id) AS transaction_count_today
FROM sales s
WHERE s.sale_date = (CURRENT_DATE AT TIME ZONE 'Asia/Jakarta')::date;

-- ------------------------------------------------------------
-- VIEW: Status stok bahan utama
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_critical_stock AS
SELECT
  rm.id,
  rm.name,
  rm.unit,
  rm.current_stock,
  rm.alert_threshold,
  rm.min_stock,
  rm.is_critical,
  get_stock_status(rm.current_stock, rm.alert_threshold) AS status
FROM raw_materials rm
WHERE rm.is_critical = true
ORDER BY
  CASE get_stock_status(rm.current_stock, rm.alert_threshold)
    WHEN 'critical' THEN 1
    WHEN 'low' THEN 2
    ELSE 3
  END,
  rm.name;

-- ------------------------------------------------------------
-- VIEW: Tren penjualan mingguan (untuk Recharts)
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_weekly_sales_trend AS
SELECT
  date_trunc('week', s.sale_date)::date AS week_start,
  SUM(s.total_amount) AS total_revenue,
  SUM(s.total_units) AS total_units,
  COUNT(s.id) AS transaction_count
FROM sales s
WHERE s.sale_date >= (CURRENT_DATE - INTERVAL '8 weeks')::date
GROUP BY date_trunc('week', s.sale_date)
ORDER BY week_start;

-- ------------------------------------------------------------
-- VIEW: HPP semua produk aktif
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_product_hpp AS
SELECT
  p.id AS product_id,
  p.name,
  p.selling_price,
  calculate_product_hpp(p.id) AS hpp_per_portion,
  (p.selling_price - calculate_product_hpp(p.id)) AS gross_margin_per_portion,
  CASE
    WHEN p.selling_price > 0 THEN
      ROUND(((p.selling_price - calculate_product_hpp(p.id)) / p.selling_price) * 100, 2)
    ELSE 0
  END AS margin_percent
FROM products p
WHERE p.is_active = true;

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY (aktifkan setelah auth ditambahkan)
-- ------------------------------------------------------------
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE raw_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE operational_costs ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bep_snapshots ENABLE ROW LEVEL SECURITY;

-- Policy sementara: authenticated users full access
-- Ganti sesuai kebutuhan multi-user nanti
CREATE POLICY "auth_full_access" ON products FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full_access" ON raw_materials FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full_access" ON product_recipes FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full_access" ON inventory_movements FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full_access" ON sales FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full_access" ON sale_items FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full_access" ON operational_costs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full_access" ON business_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full_access" ON bep_snapshots FOR ALL TO authenticated USING (true) WITH CHECK (true);
