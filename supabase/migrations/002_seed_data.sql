-- ============================================================
-- Data awal — Ceker Bowl Mercon
-- Jalankan setelah 001_initial_schema.sql
-- ============================================================

-- Produk menu
INSERT INTO products (name, slug, selling_price, description) VALUES
  ('Ceker Bowl Tanpa Tulang Nasi Daun Jeruk', 'ceker-bowl-tanpa-tulang-nasi-daun-jeruk', 15000, 'Ceker tanpa tulang, nasi putih daun jeruk'),
  ('Ceker Bowl Bakso Mercon Nasi Daun Jeruk', 'ceker-bowl-bakso-mercon-nasi-daun-jeruk', 17000, 'Ceker tanpa tulang, bakso mercon, nasi putih daun jeruk');

-- Bahan baku utama
INSERT INTO raw_materials (name, unit, unit_cost, min_stock, current_stock, alert_threshold, is_critical) VALUES
  ('Ceker Tanpa Tulang', 'gram', 45.00, 2000, 5000, 2500, true),
  ('Nasi Putih Daun Jeruk', 'porsi', 3500.00, 20, 50, 25, true),
  ('Bakso Mercon', 'gram', 55.00, 1000, 2500, 1200, false),
  ('Bumbu Mercon', 'gram', 12.00, 500, 1200, 600, false),
  ('Kemasan Bowl', 'pcs', 800.00, 30, 100, 40, false),
  ('Sendok Plastik', 'pcs', 150.00, 50, 200, 75, false);

-- Resep per porsi (contoh — sesuaikan gramasi aktual)
INSERT INTO product_recipes (product_id, raw_material_id, quantity_per_unit)
SELECT p.id, rm.id, qty
FROM (VALUES
  ('ceker-bowl-tanpa-tulang-nasi-daun-jeruk', 'Ceker Tanpa Tulang', 120.0),
  ('ceker-bowl-tanpa-tulang-nasi-daun-jeruk', 'Nasi Putih Daun Jeruk', 1.0),
  ('ceker-bowl-tanpa-tulang-nasi-daun-jeruk', 'Bumbu Mercon', 25.0),
  ('ceker-bowl-tanpa-tulang-nasi-daun-jeruk', 'Kemasan Bowl', 1.0),
  ('ceker-bowl-tanpa-tulang-nasi-daun-jeruk', 'Sendok Plastik', 1.0),
  ('ceker-bowl-bakso-mercon-nasi-daun-jeruk', 'Ceker Tanpa Tulang', 120.0),
  ('ceker-bowl-bakso-mercon-nasi-daun-jeruk', 'Bakso Mercon', 80.0),
  ('ceker-bowl-bakso-mercon-nasi-daun-jeruk', 'Nasi Putih Daun Jeruk', 1.0),
  ('ceker-bowl-bakso-mercon-nasi-daun-jeruk', 'Bumbu Mercon', 25.0),
  ('ceker-bowl-bakso-mercon-nasi-daun-jeruk', 'Kemasan Bowl', 1.0),
  ('ceker-bowl-bakso-mercon-nasi-daun-jeruk', 'Sendok Plastik', 1.0)
) AS recipe(slug, material_name, qty)
JOIN products p ON p.slug = recipe.slug
JOIN raw_materials rm ON rm.name = recipe.material_name;

-- Biaya operasional contoh (bulanan → dibagi untuk BEP harian di aplikasi)
INSERT INTO operational_costs (label, amount, period_type) VALUES
  ('Gas & Kompor', 150000, 'monthly'),
  ('Kemasan tambahan', 50000, 'monthly'),
  ('Transportasi kampus', 100000, 'monthly');
