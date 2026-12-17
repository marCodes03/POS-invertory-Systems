# Module 8: Customer Management (Lite CRM & Loyalty)

## 1. Module Overview
This module introduces customer profiling, purchase history tracking, and a lightweight loyalty rewards mechanism. It connects directly with **Module 4 (POS Checkout)**, allowing cashiers to quickly search existing members by phone number or name, register a new customer on the fly via `QuickCustomerDrawer.jsx`, inspect complete lifetime transaction history via `CustomerHistoryDrawer.jsx`, and accumulate loyalty points (1 point per ₱1 spent).

---

## 2. Database Schema Architecture

```mermaid
erDiagram
    GENDERS ||--o{ CUSTOMERS : "specifies"
    CUSTOMERS ||--o{ ORDERS : "places"

    GENDERS {
        string code PK "e.g., 'M', 'F'"
        string name "e.g., 'Male', 'Female'"
        timestamp created_at
    }

    CUSTOMERS {
        uuid id PK "gen_random_uuid()"
        string name "Customer full name"
        string phone UK "Primary lookup identifier at POS"
        string email "Optional"
        string gender_code FK "References genders(code)"
        int loyalty_points "Default 0 (1 pt per PHP 1 spent)"
        numeric total_spent "Cumulative spend in PHP"
        boolean is_active "Default true"
        timestamp created_at
        timestamp updated_at
    }

    ORDERS {
        uuid id PK
        string order_number
        uuid customer_id FK "References customers(id)"
        decimal total_amount
    }
```

---

## 3. Features & Capabilities Breakdown

1. **Customer Directory via Slide-in Drawer:** Admin and cashier interface managing Customer Name, Phone Number (unique), Email, and Gender Code via `CustomerDrawer.jsx`.
2. **POS Quick Customer Lookup:** Search-as-you-type by phone number or name directly inside the POS checkout register terminal.
3. **Inline Fast Registration at Checkout (`QuickCustomerDrawer.jsx`):** If a customer is not found, cashiers can click `"+ New Customer"` to register them in a lightweight slide-in drawer and attach them to the active cart immediately.
4. **Customer History & Lifetime Value Drawer (`CustomerHistoryDrawer.jsx`):** Slide-in drawer displaying:
   - Cumulative Lifetime Spend (`₱ PHP`).
   - Total Orders Fulfilled.
   - Current Loyalty Points Balance.
   - Interactive transaction history with clickable past order cards.
5. **Automated Loyalty Points Accrual & Reversal:** Automatically rewards 1 loyalty point for every whole ₱1 spent on completed sales, and automatically reverses/deducts points if an order is voided.

---

## 4. User Stories & Acceptance Criteria

### `US-CUST-01`: Customer Directory & Profile Management (CRUD)
- **User Story:**  
  *As an employee, I want to manage customer records with contact details and gender code, so that customer information is organized and accurate.*

- **Validation Rules:**
  - **Name:** Required, 2 to 150 characters.
  - **Phone:** Required, unique.
  - **Email:** Optional, valid email format if entered.

- **Acceptance Criteria (`US-CUST-01`):**
  - **AC-01.1:** Navigating to `/customers` displays a table showing `Customer Name`, `Phone`, `Email`, `Gender`, `Loyalty Points`, `Total Spent`, and in-column Kebab menu actions.
  - **AC-01.2:** Creating or editing opens `CustomerDrawer.jsx` (540px width).

---

### `US-CUST-02`: Quick Customer Enrollment at POS
- **User Story:**  
  *As a cashier, I want to enroll a new customer during checkout without leaving the POS screen, so that lines move quickly.*

- **Acceptance Criteria (`US-CUST-02`):**
  - **AC-02.1:** Clicking `"+ New Customer"` in the POS customer search opens `QuickCustomerDrawer.jsx`.
  - **AC-02.2:** Upon saving, the customer is saved to PostgreSQL and automatically selected in the active cart.

---

### `US-CUST-03`: Customer Transaction History Inspection
- **User Story:**  
  *As an employee, I want to review a customer's past orders and total spend, so that I can provide personalized service.*

- **Acceptance Criteria (`US-CUST-03`):**
  - **AC-03.1:** Selecting "Order History" opens `CustomerHistoryDrawer.jsx`.
  - **AC-03.2:** Displays cards for all past orders, total spend in PHP, and accumulated loyalty points.

---

## 5. Database Schema Relational Specification

```sql
-- 1. Reference Table: Genders
CREATE TABLE IF NOT EXISTS genders (
    code VARCHAR(30) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO genders (code, name) VALUES
('M', 'Male'),
('F', 'Female')
ON CONFLICT (code) DO NOTHING;

-- 2. Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255),
    gender_code VARCHAR(30) REFERENCES genders(code),
    loyalty_points INT NOT NULL DEFAULT 0 CHECK (loyalty_points >= 0),
    total_spent NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
```
