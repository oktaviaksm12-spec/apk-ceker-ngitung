-- ============================================================
-- Trigger: Kurangi stok otomatis saat penjualan dicatat
-- Menjaga relasi stok ↔ penjualan
-- ============================================================

CREATE OR REPLACE FUNCTION process_sale_stock_deduction()
RETURNS TRIGGER AS $$
DECLARE
  v_sale_id UUID;
  v_recipe RECORD;
BEGIN
  v_sale_id := NEW.sale_id;

  FOR v_recipe IN
    SELECT pr.raw_material_id, pr.quantity_per_unit * NEW.quantity AS deduct_qty
    FROM product_recipes pr
    WHERE pr.product_id = NEW.product_id
  LOOP
    -- Kurangi stok bahan
    UPDATE raw_materials
    SET current_stock = current_stock - v_recipe.deduct_qty
    WHERE id = v_recipe.raw_material_id
      AND current_stock >= v_recipe.deduct_qty;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Stok tidak cukup untuk bahan id %', v_recipe.raw_material_id;
    END IF;

    -- Catat pergerakan stok
    INSERT INTO inventory_movements (
      raw_material_id,
      movement_type,
      quantity,
      sale_id,
      reference_note
    ) VALUES (
      v_recipe.raw_material_id,
      'usage',
      v_recipe.deduct_qty,
      v_sale_id,
      'Auto-deduct dari penjualan'
    );
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sale_items_deduct_stock
  AFTER INSERT ON sale_items
  FOR EACH ROW
  EXECUTE FUNCTION process_sale_stock_deduction();

-- Trigger: update total di header sales
CREATE OR REPLACE FUNCTION sync_sale_totals()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE sales s
  SET
    total_amount = sub.total_amount,
    total_units = sub.total_units
  FROM (
    SELECT
      sale_id,
      SUM(subtotal) AS total_amount,
      SUM(quantity) AS total_units
    FROM sale_items
    WHERE sale_id = COALESCE(NEW.sale_id, OLD.sale_id)
    GROUP BY sale_id
  ) sub
  WHERE s.id = sub.sale_id;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sale_items_sync_totals
  AFTER INSERT OR UPDATE OR DELETE ON sale_items
  FOR EACH ROW
  EXECUTE FUNCTION sync_sale_totals();
