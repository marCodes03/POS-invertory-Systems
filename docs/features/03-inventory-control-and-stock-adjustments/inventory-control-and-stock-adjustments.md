# Module 3: Inventory Control & Stock Adjustments

## 1. Module Overview
This module turns product records into an active, auditable inventory management ledger. Rather than overwriting stock numbers without a trace, it maintains on-hand stock directly on each product (`products.stock_quantity`) and records every change as an immutable transaction in a `stock_movements` ledger. It uses **natural string codes** as the primary and foreign keys for movement classifications (`movement_types`), ensuring complete operational auditability.

---

## 2. Database Schema Architecture

```mermaid
erDiagram
    PRODUCTS ||--o{ STOCK_MOVEMENTS : "logs changes"
    USERS ||--o{ STOCK_MOVEMENTS : "performed by"
    MOVEMENT_TYPES ||--o{ STOCK_MOVEMENTS : "classifies"

    MOVEMENT_TYPES {
        string code PK "e.g., 'RESTOCK', 'SALE', 'SALE_RETURN', 'DAMAGE', 'EXPIRED', 'AUDIT_CORRECTION'"
        string name "Human readable label"
        string description
        timestamp created_at
    }

    STOCK_MOVEMENTS {
        uuid id PK "gen_random_uuid()"
        uuid product_id FK "References products(id)"
        string movement_type_code FK "References movement_types(code)"
        int quantity_delta "Positive or negative change (+/-)"
        int balance_before "Stock count prior to change"
        int balance_after "Stock count after change"
        uuid user_id FK "References users(id)"
        uuid order_id FK "References orders(id)"
        uuid po_id FK "References purchase_orders(id)"
        text reason_notes "Reason or employee comments"
        timestamp created_at
    }

    PRODUCTS {
        uuid id PK
        string name
        string sku
        int stock_quantity "Current physical stock count"
        int reorder_threshold "Low stock threshold"
    }
```

---

## 3. Features & Capabilities Breakdown

1. **Direct On-Hand Stock Ledger:** Maintains accurate stock on `products.stock_quantity`, protected by a database non-negative constraint (`CHECK (stock_quantity >= 0)`).
2. **Standardized Movement Types (Code as Primary Key):** Uses reference table `movement_types` (`RESTOCK`, `SALE`, `SALE_RETURN`, `DAMAGE`, `EXPIRED`, `AUDIT_CORRECTION`).
3. **Manual Stock Adjustment Flow via Drawer:** Staff with administrative privileges can record incoming restocks, write off damaged/expired goods, or adjust counts following physical audit via `AdjustStockDrawer.jsx`.
4. **Mandatory Notes for Stock Deductions:** Reductions due to damage or expiration strictly require explanatory notes before saving.
5. **Interactive Movement History Audit Modal:** `MovementHistoryModal.jsx` allows viewing the per-product or global audit trail with movement type filtering, delta, before/after balances, user/cashier name, and linked orders/POs.
6. **Visual Stock Status Badges:**
   - 🟢 **In Stock:** `stock_quantity > reorder_threshold`
   - 🟡 **Low Stock:** `1 <= stock_quantity <= reorder_threshold`
   - 🔴 **Out of Stock:** `stock_quantity == 0`
7. **Pessimistic Locking & ACID Protection:** All manual adjustments and automated checkout deductions run inside SQL transactions (`BEGIN ... SELECT ... FOR UPDATE ... COMMIT / ROLLBACK`) to prevent race conditions.

---

## 4. User Stories & Acceptance Criteria

```mermaid
flowchart TD
    subgraph AdjustmentProcess["Stock Adjustment Flow"]
        SelectProd[Open Adjust Stock Drawer] --> PickReason[Select Movement Type: RESTOCK, DAMAGE, EXPIRED, AUDIT]
        PickReason --> EnterQty[Enter Quantity & Reason Notes]
        EnterQty --> ValidateNotes{Deduction Requires Notes?}
        ValidateNotes -- Yes & Blank --> NoteErr["Error: Please enter a reason for stock write-off"]
        ValidateNotes -- Valid --> CheckNegative{Will stock fall below 0?}
        CheckNegative -- Yes --> NegStockErr["Error: Stock cannot fall below 0"]
        CheckNegative -- No --> ExecTx["Execute Transaction: Lock Product, Update Stock, Log Movement Ledger"]
        ExecTx --> LogSuccess["Success toast & updated badge"]
    end
```

---

### `US-INV-01`: Real-Time Inventory Status & Visual Badging
- **User Story:**  
  *As an employee, I want to see the current stock level and color-coded status badge for every product, so that I can immediately identify items that need replenishment.*

- **Acceptance Criteria (`US-INV-01`):**
  - **AC-01.1:** The inventory table displays `Product Name`, `SKU`, `Category`, `Current Stock`, `Reorder Threshold`, `Status Badge`, and in-column Kebab menu actions.
  - **AC-01.2:** Badges dynamically calculate:
    - Green: `stock_quantity > reorder_threshold`.
    - Yellow: `1 <= stock_quantity <= reorder_threshold`.
    - Red: `stock_quantity == 0`.
  - **AC-01.3:** Quick filter pills filter: `All Items`, `Low Stock Only`, and `Out of Stock Only`.

---

### `US-INV-02`: Manual Stock Adjustment with Reason Logging
- **User Story:**  
  *As an administrator, I want to adjust stock quantities with typed reasons, so that physical stock and digital records stay synchronized.*

- **Acceptance Criteria (`US-INV-02`):**
  - **AC-02.1:** Selecting "Adjust Stock" from the row Kebab menu opens `AdjustStockDrawer.jsx` showing current stock and live resulting balance preview.
  - **AC-02.2:** Selecting `DAMAGE` or `EXPIRED` enforces mandatory reason notes.
  - **AC-02.3:** Submitting the form writes an immutable row to `stock_movements` with `balance_before` and `balance_after`.

---

### `US-INV-03`: Movement History Audit Inspection
- **User Story:**  
  *As an administrator, I want to inspect the complete movement history for any product, so that I have a transparent audit trail of every sale, delivery, and correction.*

- **Acceptance Criteria (`US-INV-03`):**
  - **AC-03.1:** Clicking "View Movement History" opens `MovementHistoryModal.jsx`.
  - **AC-03.2:** Displays a chronological table of all deltas, movement types, resulting balances, timestamp, and responsible staff name.

---

## 5. Database Schema Relational Specification

```sql
-- 1. Movement Types Reference Table
CREATE TABLE IF NOT EXISTS movement_types (
    code VARCHAR(30) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO movement_types (code, name, description) VALUES
('RESTOCK', 'Manual Restock', 'Stock added via direct manual intake'),
('SALE', 'POS Checkout Sale', 'Stock deducted via register customer sale'),
('SALE_RETURN', 'Void Order Restock', 'Stock restored via voided customer order'),
('DAMAGE', 'Damaged Goods', 'Stock written off due to breakage or spillage'),
('EXPIRED', 'Expired Stock', 'Stock written off past its shelf life'),
('AUDIT_CORRECTION', 'Inventory Audit', 'Reconciliation adjustment following count')
ON CONFLICT (code) DO NOTHING;

-- 2. Stock Movements Ledger Table
CREATE TABLE IF NOT EXISTS stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    movement_type_code VARCHAR(30) NOT NULL REFERENCES movement_types(code),
    quantity_delta INT NOT NULL,
    balance_before INT NOT NULL CHECK (balance_before >= 0),
    balance_after INT NOT NULL CHECK (balance_after >= 0),
    user_id UUID REFERENCES users(id),
    order_id UUID REFERENCES orders(id),
    po_id UUID REFERENCES purchase_orders(id),
    reason_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_created ON stock_movements(created_at);
CREATE INDEX IF NOT EXISTS idx_stock_movements_type ON stock_movements(movement_type_code);
```
