-- ====================================================================
-- Migration: 002_concurrency_sequences.sql
-- Description: Collision-safe atomic identifier sequencing and query optimization
-- Addresses ADR-002: Strict monotonic sequential numbers under concurrent load
-- ====================================================================

-- 1. Daily Atomic Sequence Counter Table for Orders
CREATE TABLE IF NOT EXISTS daily_counters (
  counter_date DATE PRIMARY KEY,
  last_val INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Yearly Atomic Sequence Counter Table for Purchase Orders
CREATE TABLE IF NOT EXISTS yearly_counters (
  counter_year INT PRIMARY KEY,
  last_val INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Stored Procedure: Atomic Next Order Number (Format: ORD-YYYYMMDD-0001)
CREATE OR REPLACE FUNCTION get_next_order_number()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  today DATE := CURRENT_DATE;
  date_str TEXT := TO_CHAR(today, 'YYYYMMDD');
  seq_val INT;
BEGIN
  INSERT INTO daily_counters (counter_date, last_val, updated_at)
  VALUES (today, 1, NOW())
  ON CONFLICT (counter_date)
  DO UPDATE SET 
    last_val = daily_counters.last_val + 1,
    updated_at = NOW()
  RETURNING last_val INTO seq_val;

  RETURN 'ORD-' || date_str || '-' || LPAD(seq_val::TEXT, 4, '0');
END;
$$;

-- 4. Stored Procedure: Atomic Next Purchase Order Number (Format: PO-YYYY-001)
CREATE OR REPLACE FUNCTION get_next_po_number()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  this_year INT := EXTRACT(YEAR FROM CURRENT_DATE)::INT;
  seq_val INT;
BEGIN
  INSERT INTO yearly_counters (counter_year, last_val, updated_at)
  VALUES (this_year, 1, NOW())
  ON CONFLICT (counter_year)
  DO UPDATE SET 
    last_val = yearly_counters.last_val + 1,
    updated_at = NOW()
  RETURNING last_val INTO seq_val;

  RETURN 'PO-' || this_year::TEXT || '-' || LPAD(seq_val::TEXT, 3, '0');
END;
$$;

-- 5. Initialize counters from existing records if any exist
INSERT INTO daily_counters (counter_date, last_val, updated_at)
SELECT 
  CURRENT_DATE,
  COALESCE(MAX(SUBSTRING(order_number FROM 'ORD-[0-9]{8}-([0-9]+)')::INT), 0),
  NOW()
FROM orders
WHERE order_number LIKE 'ORD-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-%'
ON CONFLICT (counter_date) DO UPDATE
SET last_val = GREATEST(daily_counters.last_val, EXCLUDED.last_val);

INSERT INTO yearly_counters (counter_year, last_val, updated_at)
SELECT 
  EXTRACT(YEAR FROM CURRENT_DATE)::INT,
  COALESCE(MAX(SUBSTRING(po_number FROM 'PO-[0-9]{4}-([0-9]+)')::INT), 0),
  NOW()
FROM purchase_orders
WHERE po_number LIKE 'PO-' || EXTRACT(YEAR FROM CURRENT_DATE)::TEXT || '-%'
ON CONFLICT (counter_year) DO UPDATE
SET last_val = GREATEST(yearly_counters.last_val, EXCLUDED.last_val);

-- 6. Add composite indexes for high-speed date range and status queries
CREATE INDEX IF NOT EXISTS idx_orders_created_status ON orders(created_at DESC, status_code);
CREATE INDEX IF NOT EXISTS idx_stock_movements_prod_date ON stock_movements(product_id, created_at DESC);
