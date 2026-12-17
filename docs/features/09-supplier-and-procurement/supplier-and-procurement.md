# Module 9: Supplier & Purchase Order / Restocking (Lite Procurement)

## 1. Module Overview
While the POS terminal handles stock **outflow** (sales to café customers), this procurement module completes the inventory lifecycle by governing stock **inflow** (purchasing roasted beans, green beans, dairy, syrups, packaging, and bakery supplies from vendors). It allows administrators to maintain a vendor directory, create purchase orders (POs) with negotiated unit buy costs, and execute atomic delivery intake via `ReceivePoDrawer.jsx` that increases physical inventory, updates the audit ledger, and refreshes product cost prices.

---

## 2. Database Schema Architecture

```mermaid
erDiagram
    SUPPLIERS ||--o{ PURCHASE_ORDERS : "supplies"
    PO_STATUSES ||--o{ PURCHASE_ORDERS : "status"
    USERS ||--o{ PURCHASE_ORDERS : "created by"
    PURCHASE_ORDERS ||--o{ PURCHASE_ORDER_ITEMS : "contains"
    PRODUCTS ||--o{ PURCHASE_ORDER_ITEMS : "ordered item"
    PURCHASE_ORDERS ||--o{ STOCK_MOVEMENTS : "restocks on receipt"

    SUPPLIERS {
        uuid id PK "gen_random_uuid()"
        string company_name "Supplier legal or trade name"
        string contact_person "Representative name"
        string phone "Contact telephone"
        string email "Supplier email"
        text address "Physical warehouse or commissary address"
        boolean is_active "Default true"
        timestamp created_at
        timestamp updated_at
    }

    PO_STATUSES {
        string code PK "e.g., 'PENDING', 'RECEIVED', 'CANCELLED'"
        string name "Display label"
        timestamp created_at
    }

    PURCHASE_ORDERS {
        uuid id PK "gen_random_uuid()"
        string po_number UK "e.g., 'PO-2026-0001'"
        uuid supplier_id FK "References suppliers(id)"
        string status_code FK "References po_statuses(code)"
        uuid created_by FK "References users(id)"
        decimal total_cost "Sum of line item totals in PHP"
        text notes "Optional delivery instructions"
        timestamp received_at "Nullable"
        timestamp created_at
        timestamp updated_at
    }

    PURCHASE_ORDER_ITEMS {
        uuid id PK "gen_random_uuid()"
        uuid po_id FK "References purchase_orders(id) ON DELETE CASCADE"
        uuid product_id FK "References products(id)"
        int quantity "Units ordered (> 0)"
        decimal unit_cost "Purchase buy cost per unit (>= 0)"
        decimal line_total "quantity * unit_cost"
    }
```

---

## 3. Features & Capabilities Breakdown

1. **Supplier Directory via Slide-in Drawer:** Admin interface managing vendor companies (bean roasters, dairies, packaging distributors) via `SupplierDrawer.jsx`.
2. **Purchase Order Creation (`CreatePoDrawer.jsx`):** Allows selecting a supplier, adding multiple products, setting quantities and negotiated unit costs, and previewing total procurement costs.
3. **Sequential Collision-Safe PO Numbers:** Automatically generates sequential numbers (`PO-YYYY-XXXX`) via PostgreSQL stored function `get_next_po_number()` (ADR-002).
4. **State Machine Workflow:** Enforces clean transitions:
   - `PENDING` $\rightarrow$ `RECEIVED` (stock added to inventory).
   - `PENDING` $\rightarrow$ `CANCELLED` (voided with zero inventory impact).
   - Once `RECEIVED`, an order cannot be altered or cancelled.
5. **Atomic Stock Intake via `ReceivePoDrawer.jsx`:** Confirming shipment delivery:
   - Sets `purchase_orders.status_code = 'RECEIVED'` and `received_at = NOW()`.
   - Increments `products.stock_quantity` for every item.
   - Updates `products.cost_price = unit_cost` to reflect the latest buy cost.
   - Appends audit rows into `stock_movements` (`movement_type_code = 'RESTOCK'`) linking `po_id`.

---

## 4. User Stories & Acceptance Criteria

### `US-SUP-01`: Supplier Directory Management (CRUD)
- **User Story:**  
  *As an administrator, I want to manage supplier records, so that we have vendor contacts for ordering coffee beans and supplies.*

- **Acceptance Criteria (`US-SUP-01`):**
  - **AC-01.1:** Navigating to `/suppliers` displays a table of vendors with company name, contact person, phone, email, and actions.
  - **AC-01.2:** Creating or editing opens `SupplierDrawer.jsx`.

---

### `US-SUP-02`: Purchase Order Creation
- **User Story:**  
  *As an administrator, I want to create a purchase order with multiple items and buy costs, so that we can order replenishment supplies.*

- **Acceptance Criteria (`US-SUP-02`):**
  - **AC-02.1:** Opening `CreatePoDrawer.jsx` provides a supplier picker and item selector.
  - **AC-02.2:** Selecting an item auto-fills `products.cost_price`, allowing cost overrides if vendor pricing changed.
  - **AC-02.3:** Saving generates a sequential PO number and creates the order in `'PENDING'` status without modifying inventory yet.

---

### `US-SUP-03`: Purchase Order Receiving & Stock Inflow
- **User Story:**  
  *As an administrator, I want to confirm delivery receipt, so that stock counts automatically increase and cost prices are refreshed.*

- **Acceptance Criteria (`US-SUP-03`):**
  - **AC-03.1:** Clicking "Receive Delivery" on any pending PO opens `ReceivePoDrawer.jsx`.
  - **AC-03.2:** Confirming intake executes an atomic transaction:
    - Sets PO status to `RECEIVED`.
    - Increments `products.stock_quantity`.
    - Updates `products.cost_price = unit_cost`.
    - Appends restock movements to `stock_movements`.

---

## 5. Database Schema Relational Specification

```sql
-- 1. PO Statuses Reference Table
CREATE TABLE IF NOT EXISTS po_statuses (
    code VARCHAR(30) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO po_statuses (code, name) VALUES
('PENDING', 'Pending Delivery'),
('RECEIVED', 'Received / In Stock'),
('CANCELLED', 'Cancelled')
ON CONFLICT (code) DO NOTHING;

-- 2. Suppliers Table
CREATE TABLE IF NOT EXISTS suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name VARCHAR(150) NOT NULL,
    contact_person VARCHAR(100),
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Purchase Orders Table
CREATE TABLE IF NOT EXISTS purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    po_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    created_by UUID NOT NULL REFERENCES users(id),
    status_code VARCHAR(30) NOT NULL DEFAULT 'PENDING' REFERENCES po_statuses(code),
    total_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    notes TEXT,
    received_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Purchase Order Items Table
CREATE TABLE IF NOT EXISTS purchase_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    po_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_cost NUMERIC(10, 2) NOT NULL,
    line_total NUMERIC(12, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_po_number ON purchase_orders(po_number);
CREATE INDEX IF NOT EXISTS idx_po_supplier ON purchase_orders(supplier_id);
CREATE INDEX IF NOT EXISTS idx_po_items_po ON purchase_order_items(po_id);
```
