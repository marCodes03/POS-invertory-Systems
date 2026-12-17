# Module 4: Point of Sale (POS Checkout Terminal)

## 1. Module Overview
This is the core operational engine used by cashiers. It features a touch-friendly visual product catalog with category pills, live keyword and SKU search, real-time cart state management, Philippine BIR 12% statutory VAT-inclusive calculations, multi-tender payment processing (Cash, Multi-Merchant QR Wallet), and **atomic database execution** that creates order records, locks historical line item pricing, and decrements stock within a single ACID transaction.

---

## 2. Database Schema Architecture

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "processed by cashier"
    PAYMENT_METHODS ||--o{ ORDERS : "paid with"
    ORDER_STATUSES ||--o{ ORDERS : "status"
    ORDERS ||--o{ ORDER_ITEMS : "contains"
    PRODUCTS ||--o{ ORDER_ITEMS : "sold as"

    PAYMENT_METHODS {
        string code PK "e.g., 'CASH', 'CARD', 'DIGITAL_WALLET', 'QR'"
        string name "Display label"
        timestamp created_at
    }

    ORDER_STATUSES {
        string code PK "e.g., 'COMPLETED', 'CANCELLED', 'REFUNDED'"
        string name "Display label"
        timestamp created_at
    }

    ORDERS {
        uuid id PK "gen_random_uuid()"
        string order_number UK "e.g., 'ORD-20261109-0001'"
        uuid cashier_id FK "References users(id)"
        uuid customer_id FK "Nullable - references customers(id)"
        string payment_method_code FK "References payment_methods(code)"
        decimal subtotal "Gross menu sum of items"
        decimal discount_pct "Order-level discount percent"
        decimal discount_amount "Deducted discount in PHP"
        decimal tax_amount "12% Statutory VAT extracted"
        decimal total_amount "Final payable amount in PHP"
        decimal amount_tendered "Money tendered by customer"
        decimal change_amount "Change returned to customer"
        string card_auth_ref "Reference or Approval code"
        string status_code FK "References order_statuses(code)"
        text void_reason "Nullable"
        uuid voided_by FK "Nullable - references users(id)"
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        uuid id PK "gen_random_uuid()"
        uuid order_id FK "References orders(id) ON DELETE CASCADE"
        uuid product_id FK "References products(id)"
        string item_name "Product name snapshot at sale"
        int quantity "Units sold (> 0)"
        decimal unit_cost_at_sale "Historical COGS snapshot"
        decimal unit_price_at_sale "Historical retail price snapshot"
        decimal line_total "quantity * unit_price_at_sale"
        timestamp created_at
    }
```

---

## 3. Features & Capabilities Breakdown

1. **Touch-First POS Catalog & Category Pills:** Cashiers can filter items by clicking category pills or use the live keyword search input to locate items by Name or SKU.
2. **Philippine BIR 12% Statutory VAT-Inclusive Standard (ADR-010, UD-001):** Menu prices are the exact final price paid by customers at checkout. The 12% statutory VAT is extracted backwards:
   $$\text{VAT} = \text{Total} - \frac{\text{Total}}{1.12}$$
3. **Interactive Shopping Cart:** Real-time quantity steppers (`+` / `-`), line item removal, and "Clear Cart" with confirmation.
4. **Historical Price Snapshotting (Audit Protection):** Saves `unit_cost_at_sale` and `unit_price_at_sale` in `order_items` so that future catalog price edits never alter historical sales data or profit margins.
5. **Checkout & Payment Tender Modal (`PaymentModal.jsx`):**
   - **Cash Tender:** Quick cash bill buttons (`Exact`, `₱100`, `₱200`, `₱500`, `₱1,000`) and live change calculation.
   - **Multi-Merchant QR Wallet:** Supports 1-tap switching between configured payment providers (GCash, Maya, QR Ph, ShopeePay) with account details and a 1-click **"Counter Fullscreen Zoom"** modal for counter customer phone scanning (UD-025, UD-026).
   - **Debit / Credit Guard:** Card payment button is visually disabled with a "Coming Soon" badge pending card hardware integration (UD-020).
6. **Atomic ACID Checkout Execution:** In a single database transaction (`BEGIN ... SELECT FOR UPDATE ... COMMIT`):
   - Validates live stock availability.
   - Generates sequential order number via `get_next_order_number()` (ADR-002).
   - Inserts the `orders` header and `order_items`.
   - Decrements `products.stock_quantity`.
   - Inserts audit rows into `stock_movements` (`movement_type_code = 'SALE'`).
   - Increments customer `loyalty_points` (1 pt per ₱1 spent) and `total_spent` if a customer is attached.
7. **Direct Terminal Sign-Out:** The top bar (`PosShell.jsx`) includes a 1-tap "Log Out" button with amber highlight (UD-022).

---

## 4. User Stories & Acceptance Criteria

```mermaid
flowchart TD
    subgraph POSCheckoutFlow["POS Checkout Flow"]
        ClickGrid[Click Product Card in Grid] --> AddToCart[Add / Increment Item in Cart]
        AddToCart --> ReviewCart[Review Items, Apply Discount Tier]
        ReviewCart --> ClickCheckout[Click 'Proceed to Payment']
        ClickCheckout --> SelectTender{Select Payment Method}
        SelectTender -- Cash --> EnterCash[Enter Cash Tendered / Quick Bills]
        SelectTender -- Digital QR --> SwitchProvider[Select Provider Pill: GCash, Maya, QR Ph]
        SwitchProvider --> ZoomModal[Optional: Open Customer Counter Fullscreen Zoom]
        EnterCash --> ValidateTender{Tendered >= Total?}
        ValidateTender -- No --> TenderErr["Error: Tendered amount is less than total"]
        ValidateTender -- Yes --> ExecSaleTx["Execute ACID Transaction: Lock Stock, Create Order, Deduct Inventory"]
        ExecSaleTx --> ShowReceiptModal["Order Success! Show Change & Printable Thermal Receipt"]
    end
```

---

### `US-POS-01`: Product Selection & Touchscreen Grid Browsing
- **User Story:**  
  *As a cashier, I want to add products to the cart by clicking visual product cards or searching by name or SKU, so that I can quickly ring up customer purchases.*

- **Acceptance Criteria (`US-POS-01`):**
  - **AC-01.1:** The POS screen displays category tabs (`All`, `Hot Coffee`, `Cold Brews`, `Artisan Bakery`, etc.) and a responsive product card grid.
  - **AC-01.2:** Clicking a product card adds 1 unit to the active cart. If the product is already in the cart, its quantity increments by 1.
  - **AC-01.3:** If an item with `stock_quantity = 0` is clicked:
    - The item cannot be added to the cart.
    - **Validation Toast:** *"'{Product Name}' is currently out of stock and cannot be added to the cart."*
  - **AC-01.4:** The live search input filters products by name or SKU instantly.

---

### `US-POS-02`: Cart State Management & VAT-Inclusive Calculations
- **User Story:**  
  *As a cashier, I want to adjust quantities, apply approved discount tiers, and see live VAT-inclusive totals, so that the customer pays the exact printed menu price.*

- **Acceptance Criteria (`US-POS-02`):**
  - **AC-02.1:** Each line item in the cart shows thumbnail, name, unit price, quantity stepper, and remove button.
  - **AC-02.2:** Attempting to increase quantity beyond available stock displays an alert toast.
  - **AC-02.3:** Totals calculate with 12% statutory VAT embedded:
    - `Subtotal` = $\sum (\text{item.quantity} \times \text{item.unit\_price})$.
    - `Total Amount` = $\text{Subtotal} - \text{Discount Amount}$.
    - `12% Statutory VAT (Included)` = $\text{Total} - \frac{\text{Total}}{1.12}$.
  - **AC-02.4:** Discount percentage pills load dynamically from `store_settings.discount_tiers`, with an expandable Custom % input.

---

### `US-POS-03`: Payment Tender & Change Calculation
- **User Story:**  
  *As a cashier, I want to process Cash or Digital Wallet / QR payments and compute change accurately.*

- **Acceptance Criteria (`US-POS-03`):**
  - **AC-03.1:** Clicking `"Proceed to Checkout"` opens the payment modal.
  - **AC-03.2:** When `CASH` is chosen:
    - Provides fast denomination buttons: `Exact`, `₱100`, `₱200`, `₱500`, `₱1,000`.
    - Automatically displays `Change Due = amount_tendered - total_amount`.
    - If tendered is less than total, the `"Complete Sale"` button is disabled.
  - **AC-03.3:** When `QR` is chosen:
    - Provides 1-tap provider tabs (`[ GCash ]`, `[ Maya ]`, `[ QR Ph ]`).
    - Displays provider QR photo, account name, and mobile number.
    - Includes a 1-click "Zoom / Fullscreen Counter Display" for customer scanning.

---

### `US-POS-04`: Atomic Transaction Execution & Order Completion
- **User Story:**  
  *As a system administrator, I want orders and inventory reductions processed within a single database transaction, so that stock is locked and protected against race conditions.*

- **Acceptance Criteria (`US-POS-04`):**
  - **AC-04.1:** Clicking `"Complete Sale"` starts a database transaction (`BEGIN`):
    - Obtains next sequential order number via `get_next_order_number()` (`ORD-YYYYMMDD-XXXX`).
    - Locks product stock rows (`SELECT stock_quantity FROM products WHERE id = $1 FOR UPDATE`).
    - Verifies stock availability; rolls back if insufficient.
    - Inserts `orders` and `order_items` records with historical cost and price snapshots.
    - Decrements `products.stock_quantity`.
    - Appends an audit entry to `stock_movements` (`type: 'SALE'`).
    - Commits transaction (`COMMIT`).
  - **AC-04.2:** Resets cart and displays `ReceiptModal.jsx` with printable thermal receipt preview.

---

## 5. Database Schema Relational Specification

```sql
-- 1. Reference Table: Payment Methods
CREATE TABLE IF NOT EXISTS payment_methods (
    code VARCHAR(30) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO payment_methods (code, name) VALUES
('CASH', 'Cash'),
('CARD', 'Credit / Debit Card'),
('DIGITAL_WALLET', 'Digital Wallet'),
('QR', 'Digital Wallet / QR (GCash / Maya / QR Ph)')
ON CONFLICT (code) DO NOTHING;

-- 2. Reference Table: Order Statuses
CREATE TABLE IF NOT EXISTS order_statuses (
    code VARCHAR(30) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO order_statuses (code, name) VALUES
('COMPLETED', 'Completed'),
('CANCELLED', 'Cancelled / Voided'),
('REFUNDED', 'Refunded')
ON CONFLICT (code) DO NOTHING;

-- 3. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    cashier_id UUID NOT NULL REFERENCES users(id),
    customer_id UUID REFERENCES customers(id),
    payment_method_code VARCHAR(30) NOT NULL REFERENCES payment_methods(code),
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    discount_pct NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    tax_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    amount_tendered NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    change_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    card_auth_ref VARCHAR(100),
    status_code VARCHAR(30) NOT NULL DEFAULT 'COMPLETED' REFERENCES order_statuses(code),
    void_reason TEXT,
    voided_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    item_name VARCHAR(150) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_cost_at_sale NUMERIC(10, 2) NOT NULL,
    unit_price_at_sale NUMERIC(10, 2) NOT NULL,
    line_total NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_cashier ON orders(cashier_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status_code);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
```
