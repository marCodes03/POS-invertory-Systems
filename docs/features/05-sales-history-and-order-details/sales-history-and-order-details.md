# Module 5: Sales History & Order Details

## 1. Module Overview
This module gives cashiers and administrators full visibility into past transactions. It allows staff to search and filter historical sales by date range, payment method, or status, inspect exact receipt line items (with historical pricing preserved) inside a slide-in drawer, re-trigger receipt printing, and execute order voids with **automatic, atomic inventory restocking and loyalty points reversal**.

---

## 2. Database Schema Architecture

```mermaid
erDiagram
    ORDERS ||--o{ ORDER_ITEMS : "contains"
    USERS ||--o{ ORDERS : "processed by cashier"
    USERS ||--o{ ORDERS : "voided by (admin)"
    ORDER_STATUSES ||--o{ ORDERS : "status"
    PAYMENT_METHODS ||--o{ ORDERS : "paid with"
    STOCK_MOVEMENTS ||--o{ ORDERS : "re-stocks on void"

    ORDERS {
        uuid id PK "gen_random_uuid()"
        string order_number UK
        uuid cashier_id FK "References users(id)"
        uuid customer_id FK "Nullable"
        decimal subtotal
        decimal discount_pct
        decimal discount_amount
        decimal tax_amount "12% Statutory VAT included"
        decimal total_amount
        string payment_method_code FK
        decimal amount_tendered
        decimal change_amount
        string status_code FK "COMPLETED, CANCELLED, REFUNDED"
        text void_reason "Nullable - audit explanation"
        uuid voided_by FK "Nullable - references users(id)"
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        uuid id PK "gen_random_uuid()"
        uuid order_id FK
        uuid product_id FK
        string item_name
        decimal unit_cost_at_sale
        decimal unit_price_at_sale
        int quantity
        decimal line_total
        timestamp created_at
    }
```

---

## 3. Features & Capabilities Breakdown

1. **Transaction Ledger & Search:** Paginated view of orders with search by `order_number` and filtering by Date Range (`Today`, `Last 7 Days`, `This Month`, or custom ISO start/end dates), Payment Method, and Status.
2. **Order Detail Inspection via Drawer:** `OrderDetailsDrawer.jsx` displays an itemized breakdown showing item names, quantities, unit prices, discounts, tax, tender details, and customer name.
3. **Receipt Reprinting:** Cashiers or admins can click "Reprint Receipt" to open the thermal receipt modal or browser print dialog with a watermark indicating `*** REPRINT / DUPLICATE COPY ***`.
4. **Order Void & Atomic Restock Workflow:**
   - Restricted strictly to users with `ADMIN` privileges.
   - Mandatory human reason required ($\ge 5$ characters).
   - Atomically updates status to `'CANCELLED'`.
   - Restores sold item quantities back to `products.stock_quantity`.
   - Appends audit entries to `stock_movements` with `movement_type_code = 'SALE_RETURN'`.
   - Reverses/deducts customer loyalty points and total spend accrued during the initial sale.

---

## 4. User Stories & Acceptance Criteria

```mermaid
flowchart TD
    subgraph SalesHistoryFlow["Sales History & Void Flow"]
        ViewList[Browse Paginated Sales List] --> SearchOrder[Search by Order # or Filter by Date/Status]
        SearchOrder --> OpenDrawer[Click 'View Details' -> Open OrderDetailsDrawer]
        OpenDrawer --> InspectItems[Inspect Line Items, Pricing, Cashier Name]
        InspectItems --> ChooseAction{Choose Action}
        ChooseAction -- Reprint --> PrintReceipt[Trigger Receipt Print with 'Reprint' Watermark]
        ChooseAction -- Void Order --> CheckAdmin{Is User Admin?}
        CheckAdmin -- No --> DenyVoid["Error: Admin permission required to void order"]
        CheckAdmin -- Yes --> InputReason[Enter Void Reason (>= 5 chars)]
        InputReason --> ExecVoidTx["Execute ACID Transaction: Set Status CANCELLED, Return Stock, Reverse Loyalty Points, Log Restock Ledger"]
        ExecVoidTx --> VoidSuccess["Success: Order voided, stock restored, loyalty reversed"]
    end
```

---

### `US-SALE-01`: Sales History Listing, Pagination & Filtering
- **User Story:**  
  *As an employee, I want to view a chronological list of sales transactions with search and filter controls, so that I can audit shift sales or locate specific customer receipts.*

- **Acceptance Criteria (`US-SALE-01`):**
  - **AC-01.1:** The sales history table displays columns: `Date & Time`, `Order Number`, `Cashier Name`, `Total Amount`, `Payment Method`, `Status Badge`, and in-column Kebab menu actions.
  - **AC-01.2:** Status badges are color-coded:
    - 🟢 `COMPLETED`: Green badge.
    - 🔴 `CANCELLED`: Red badge.
    - 🟡 `REFUNDED`: Amber badge.
  - **AC-01.3:** An instant search bar matches full or partial `order_number`.
  - **AC-01.4:** Date filter controls support `Today`, `Last 7 Days`, `This Month`, or custom ISO date queries (`start_date`, `end_date`).

---

### `US-SALE-02`: Order Void & Atomic Inventory Reversion
- **User Story:**  
  *As an administrator, I want to void an order and record a reason, so that accidental sales are cancelled, physical stock is accurately restored, and loyalty points are reversed.*

- **Validation Rules:**
  - **User Role:** Must have `role_code = 'ADMIN'`.
  - **Void Reason:** Required, minimum 5 characters.
  - **Order Status:** Must currently be `'COMPLETED'`.

- **Acceptance Criteria (`US-SALE-02`):**
  - **AC-02.1:** Cashiers attempting to void an order are blocked.
  - **AC-02.2:** When an administrator enters a valid reason and confirms:
    - Sets `orders.status_code = 'CANCELLED'`.
    - Sets `orders.void_reason` and `orders.voided_by = req.user.id`.
    - Increments `products.stock_quantity` by the sold quantities.
    - Inserts `stock_movements` rows (`type: 'SALE_RETURN'`).
    - Deducts earned loyalty points from the customer account if one was attached.
  - **AC-02.3:** Once cancelled, an order cannot be voided again.
