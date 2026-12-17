-- ====================================================================
-- Seed: 001_cafe_seeds.sql
-- Description: Realistic Philippine Specialty Café Seeds for Copper Crema
-- Pricing: ₱120 - ₱750 PHP, 12% statutory VAT, demo credentials
-- Valid Hex UUID prefixes:
--   Users:           a0000000-...
--   Categories:      c0000000-...
--   Products:        b0000000-...
--   Suppliers:       d0000000-...
--   Customers:       e0000000-...
--   Purchase Orders: f0000000-...
--   Orders:          10000000-...
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. Reference Data
-- --------------------------------------------------------------------

INSERT INTO roles (code, name, description) VALUES
  ('ADMIN', 'Administrator', 'Full system access, inventory management, reports, user control'),
  ('CASHIER', 'Cashier / Barista', 'Point of sale checkout, sales history, customer lookup')
ON CONFLICT (code) DO NOTHING;

INSERT INTO genders (code, name) VALUES
  ('MALE', 'Male'),
  ('FEMALE', 'Female'),
  ('NON_BINARY', 'Non-Binary'),
  ('PREFER_NOT_TO_SAY', 'Prefer Not to Say')
ON CONFLICT (code) DO NOTHING;

INSERT INTO movement_types (code, name, description) VALUES
  ('RESTOCK', 'Restock (+)', 'Inbound inventory replenishment via supplier or PO'),
  ('SALE', 'POS Sale (-)', 'Automated inventory deduction from point of sale order'),
  ('DAMAGE', 'Damage / Waste (-)', 'Items spilled, crushed, or damaged on premise'),
  ('EXPIRED', 'Expired / Spoiled (-)', 'Perishable ingredients past best-by date'),
  ('AUDIT_CORRECTION', 'Physical Audit (=)', 'Discrepancy adjustment from physical stock audit'),
  ('SALE_RETURN', 'Sale Return / Void (+)', 'Restored inventory from voided transaction')
ON CONFLICT (code) DO NOTHING;

INSERT INTO payment_methods (code, name) VALUES
  ('CASH', 'Philippine Peso Cash'),
  ('CARD', 'Credit / Debit Card'),
  ('DIGITAL_WALLET', 'Digital Wallet (GCash / Maya)')
ON CONFLICT (code) DO NOTHING;

INSERT INTO order_statuses (code, name) VALUES
  ('COMPLETED', 'Completed'),
  ('CANCELLED', 'Voided / Cancelled')
ON CONFLICT (code) DO NOTHING;

INSERT INTO po_statuses (code, name) VALUES
  ('PENDING', 'Pending Delivery'),
  ('RECEIVED', 'Shipment Received'),
  ('CANCELLED', 'Cancelled')
ON CONFLICT (code) DO NOTHING;

-- --------------------------------------------------------------------
-- 2. Store Settings (12% Statutory VAT)
-- --------------------------------------------------------------------

INSERT INTO store_settings (id, store_name, address, phone, tax_rate_pct, receipt_header, receipt_footer)
VALUES (
  1,
  'Copper Crema Coffee & Roastery',
  '124 Kalayaan Ave, Diliman, Quezon City, Metro Manila',
  '+63 2 8920 1234',
  12.00,
  'CRAFTED WITH PASSION • ROASTED WITH PRECISION',
  'Salamat sa pagbisita! Thank you for supporting artisan coffee.'
)
ON CONFLICT (id) DO UPDATE SET
  tax_rate_pct = EXCLUDED.tax_rate_pct,
  receipt_header = EXCLUDED.receipt_header,
  receipt_footer = EXCLUDED.receipt_footer;

-- --------------------------------------------------------------------
-- 3. Staff Users
-- Demo Passwords:
-- admin@coppercrema.com -> Admin123!
-- barista@coppercrema.com -> Barista123!
-- --------------------------------------------------------------------

INSERT INTO users (id, name, email, password_hash, role_code, is_active) VALUES
  (
    'a0000000-0000-0000-0000-000000000001',
    'Alex Dizon',
    'admin@coppercrema.com',
    '$2a$10$j2bMWkcX3MGOFOIq339C8.WzYEpu7967My/1owFjP3r0eF0LPryJS',
    'ADMIN',
    true
  ),
  (
    'a0000000-0000-0000-0000-000000000002',
    'Jane Santos',
    'barista@coppercrema.com',
    '$2a$10$Z96cZNEdig82ALrC4qr9tOKnaaQnDUvLsplv1jNcR2zbne2jM.Go.',
    'CASHIER',
    true
  )
ON CONFLICT (email) DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  name = EXCLUDED.name;

-- --------------------------------------------------------------------
-- 4. Product Categories
-- --------------------------------------------------------------------

INSERT INTO categories (id, name, code, color_hex, display_order, is_active) VALUES
  ('c0000000-0000-0000-0000-000000000001', 'Hot Espresso & Brews', 'HOT_ESPRESSO', '#B45309', 1, true),
  ('c0000000-0000-0000-0000-000000000002', 'Cold & Iced Beverages', 'COLD_DRINKS', '#0F766E', 2, true),
  ('c0000000-0000-0000-0000-000000000003', 'Artisan Bakery & Pastries', 'BAKERY', '#D97706', 3, true),
  ('c0000000-0000-0000-0000-000000000004', 'All-Day Sandwiches & Bites', 'SANDWICHES', '#4A2E18', 4, true),
  ('c0000000-0000-0000-0000-000000000005', 'Retail Whole Bean & Merch', 'RETAIL_BEANS', '#0D5C75', 5, true)
ON CONFLICT (code) DO NOTHING;

-- --------------------------------------------------------------------
-- 5. Products (20 Realistic Café Items: ₱120 - ₱750)
-- --------------------------------------------------------------------

INSERT INTO products (id, category_id, name, sku, cost_price, selling_price, stock_quantity, reorder_threshold, image_url, is_active) VALUES
  -- Category 1: Hot Espresso & Brews
  ('b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Single Origin Espresso (Double)', 'CC-HOT-001', 30.00, 120.00, 85, 20, 'https://images.unsplash.com/photo-1579992357154-faf4bde95b3d?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', 'Americano 12oz', 'CC-HOT-002', 35.00, 140.00, 90, 20, 'https://images.unsplash.com/photo-1551030173-122aabc4489c?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000001', 'Spanish Latte 12oz', 'CC-HOT-003', 50.00, 175.00, 65, 15, 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000001', 'Vanilla Oat Flat White', 'CC-HOT-004', 55.00, 185.00, 50, 15, 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000001', 'Craft Caramel Macchiato', 'CC-HOT-005', 52.00, 180.00, 45, 15, 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=400&auto=format&fit=crop&q=80', true),

  -- Category 2: Cold & Iced Beverages
  ('b0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000002', 'Cold Brew 16oz', 'CC-COLD-001', 40.00, 175.00, 40, 15, 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000007', 'c0000000-0000-0000-0000-000000000002', 'Nitro Cold Brew 16oz', 'CC-COLD-002', 50.00, 195.00, 25, 10, 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000008', 'c0000000-0000-0000-0000-000000000002', 'Iced Dirty Horchata', 'CC-COLD-003', 55.00, 190.00, 35, 12, 'https://images.unsplash.com/photo-1553909489-cd47e0907980?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000009', 'c0000000-0000-0000-0000-000000000002', 'Iced Uji Matcha Latte', 'CC-COLD-004', 60.00, 195.00, 30, 10, 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000002', 'Iced Sea Salt Cream Americano', 'CC-COLD-005', 48.00, 180.00, 38, 12, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&auto=format&fit=crop&q=80', true),

  -- Category 3: Artisan Bakery & Pastries
  ('b0000000-0000-0000-0000-000000000011', 'c0000000-0000-0000-0000-000000000003', 'Butter Croissant', 'CC-BAK-001', 45.00, 130.00, 18, 10, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000012', 'c0000000-0000-0000-0000-000000000003', 'Almond Croissant', 'CC-BAK-002', 55.00, 155.00, 8, 12, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80', true), -- Low Stock alert trigger
  ('b0000000-0000-0000-0000-000000000013', 'c0000000-0000-0000-0000-000000000003', 'Dark Chocolate Babka Slice', 'CC-BAK-003', 60.00, 160.00, 12, 10, 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000014', 'c0000000-0000-0000-0000-000000000003', 'Blueberry Cream Scone', 'CC-BAK-004', 48.00, 140.00, 15, 10, 'https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e?w=400&auto=format&fit=crop&q=80', true),

  -- Category 4: All-Day Sandwiches & Bites
  ('b0000000-0000-0000-0000-000000000015', 'c0000000-0000-0000-0000-000000000004', 'Sourdough Prosciutto & Truffle Panini', 'CC-SND-001', 110.00, 295.00, 20, 8, 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000016', 'c0000000-0000-0000-0000-000000000004', 'Four Cheese Sourdough Melt', 'CC-SND-002', 95.00, 260.00, 22, 8, 'https://images.unsplash.com/photo-1619096252214-efc6b45a2c72?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000017', 'c0000000-0000-0000-0000-000000000004', 'Roasted Herb Chicken Focaccia', 'CC-SND-003', 120.00, 320.00, 16, 8, 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80', true),

  -- Category 5: Retail Whole Bean & Merch
  ('b0000000-0000-0000-0000-000000000018', 'c0000000-0000-0000-0000-000000000005', 'Copper Crema Signature Blend 250g', 'CC-RET-001', 280.00, 650.00, 3, 10, 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?w=400&auto=format&fit=crop&q=80', true), -- Low Stock alert trigger
  ('b0000000-0000-0000-0000-000000000019', 'c0000000-0000-0000-0000-000000000005', 'Benguet Single Origin Arabica 250g', 'CC-RET-002', 310.00, 690.00, 14, 8, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&auto=format&fit=crop&q=80', true),
  ('b0000000-0000-0000-0000-000000000020', 'c0000000-0000-0000-0000-000000000005', 'Mt. Apo Honey Process Micro-lot 250g', 'CC-RET-003', 340.00, 750.00, 2, 6, 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&auto=format&fit=crop&q=80', true) -- Low Stock alert trigger
ON CONFLICT (sku) DO UPDATE SET
  selling_price = EXCLUDED.selling_price,
  cost_price = EXCLUDED.cost_price,
  stock_quantity = EXCLUDED.stock_quantity,
  image_url = EXCLUDED.image_url;

-- --------------------------------------------------------------------
-- 6. Suppliers & Vendors
-- --------------------------------------------------------------------

INSERT INTO suppliers (id, company_name, contact_person, phone, email, address, is_active) VALUES
  (
    'd0000000-0000-0000-0000-000000000001',
    'Northern Highlands Coffee Co-op',
    'Esteban Balaguer',
    '+63 74 442 8890',
    'esteban@highlandbeans.ph',
    'Kilometer 5, Asin Road, Baguio City, Benguet',
    true
  ),
  (
    'd0000000-0000-0000-0000-000000000002',
    'Hacienda Fresh Dairy & Milks',
    'Clara Dimaculangan',
    '+63 43 784 1120',
    'clara@haciendadairy.ph',
    'Barangay Marawoy, Lipa City, Batangas',
    true
  ),
  (
    'd0000000-0000-0000-0000-000000000003',
    'Artisan Crust Bakery Hub',
    'Ramon Bautista',
    '+63 2 8941 5560',
    'ramon@artisancrust.ph',
    '45 Riverbanks Ave, Marikina City, Metro Manila',
    true
  )
ON CONFLICT (id) DO NOTHING;

-- --------------------------------------------------------------------
-- 7. Customers & Loyalty Program
-- --------------------------------------------------------------------

INSERT INTO customers (id, name, phone, email, gender_code, loyalty_points, total_spent, is_active) VALUES
  (
    'e0000000-0000-0000-0000-000000000001',
    'Maria Santos',
    '+63 917 123 4567',
    'maria.santos@gmail.com',
    'FEMALE',
    420,
    4200.00,
    true
  ),
  (
    'e0000000-0000-0000-0000-000000000002',
    'Juan dela Cruz',
    '+63 918 234 5678',
    'juan.delacruz@yahoo.com',
    'MALE',
    185,
    1850.00,
    true
  ),
  (
    'e0000000-0000-0000-0000-000000000003',
    'Sofia Reyes',
    '+63 920 345 6789',
    'sofia.reyes@icloud.com',
    'FEMALE',
    890,
    8900.00,
    true
  )
ON CONFLICT (phone) DO UPDATE SET
  loyalty_points = EXCLUDED.loyalty_points,
  total_spent = EXCLUDED.total_spent;

-- --------------------------------------------------------------------
-- 8. Initial Audit Stock Movements (Baseline Ledger)
-- --------------------------------------------------------------------

INSERT INTO stock_movements (
  product_id,
  movement_type_code,
  quantity_delta,
  balance_before,
  balance_after,
  user_id,
  reason_notes
)
SELECT
  id,
  'RESTOCK',
  stock_quantity,
  0,
  stock_quantity,
  'a0000000-0000-0000-0000-000000000001',
  'Initial store inventory intake and baseline stock audit'
FROM products
WHERE NOT EXISTS (
  SELECT 1 FROM stock_movements sm WHERE sm.product_id = products.id
);

-- --------------------------------------------------------------------
-- 9. Sample Purchase Orders
-- --------------------------------------------------------------------

INSERT INTO purchase_orders (
  id,
  po_number,
  supplier_id,
  created_by,
  status_code,
  total_cost,
  notes,
  received_at
) VALUES
  (
    'f0000000-0000-0000-0000-000000000001',
    'PO-2026-001',
    'd0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'RECEIVED',
    16800.00,
    'Q4 Benguet and Mt. Apo specialty harvest shipment',
    NOW() - INTERVAL '3 days'
  ),
  (
    'f0000000-0000-0000-0000-000000000002',
    'PO-2026-002',
    'd0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'PENDING',
    4200.00,
    'Weekly fresh artisan croissant & babka replenishment order',
    NULL
  )
ON CONFLICT (po_number) DO NOTHING;

INSERT INTO purchase_order_items (id, po_id, product_id, quantity, unit_cost, line_total) VALUES
  (
    gen_random_uuid(),
    'f0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000019',
    30,
    310.00,
    9300.00
  ),
  (
    gen_random_uuid(),
    'f0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000020',
    25,
    300.00,
    7500.00
  ),
  (
    gen_random_uuid(),
    'f0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000011',
    40,
    45.00,
    1800.00
  ),
  (
    gen_random_uuid(),
    'f0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000012',
    40,
    60.00,
    2400.00
  )
ON CONFLICT DO NOTHING;

-- --------------------------------------------------------------------
-- 10. Sample Completed Orders (Demonstrating VAT & Frozen Item Pricing)
-- --------------------------------------------------------------------

INSERT INTO orders (
  id,
  order_number,
  cashier_id,
  customer_id,
  payment_method_code,
  subtotal,
  discount_pct,
  discount_amount,
  tax_amount,
  total_amount,
  amount_tendered,
  change_amount,
  status_code,
  created_at
) VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    'ORD-20261106-0001',
    'a0000000-0000-0000-0000-000000000002',
    'e0000000-0000-0000-0000-000000000001',
    'CASH',
    340.00,
    0.00,
    0.00,
    40.80,
    380.80,
    500.00,
    119.20,
    'COMPLETED',
    NOW() - INTERVAL '2 hours'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    'ORD-20261106-0002',
    'a0000000-0000-0000-0000-000000000002',
    'e0000000-0000-0000-0000-000000000003',
    'DIGITAL_WALLET',
    650.00,
    10.00,
    65.00,
    70.20,
    655.20,
    655.20,
    0.00,
    'COMPLETED',
    NOW() - INTERVAL '45 minutes'
  )
ON CONFLICT (order_number) DO NOTHING;

-- Line Items for Sample Orders
INSERT INTO order_items (
  order_id,
  product_id,
  item_name,
  quantity,
  unit_cost_at_sale,
  unit_price_at_sale,
  line_total
) VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000004',
    'Vanilla Oat Flat White',
    1,
    55.00,
    185.00,
    185.00
  ),
  (
    '10000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000012',
    'Almond Croissant',
    1,
    55.00,
    155.00,
    155.00
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000018',
    'Copper Crema Signature Blend 250g',
    1,
    280.00,
    650.00,
    650.00
  )
ON CONFLICT DO NOTHING;
