# Copper Crema Coffee — Master End-to-End Implementation Plan

> **Educational Reference Project**: Modern Point of Sale (POS) and Inventory Management System for Specialty Coffee Shops & Roasteries.  
> **Tech Stack**: React 18 (Vite) + Tailwind CSS • Node.js (Express) • PostgreSQL 16 (Docker) • node-postgres (`pg`)  
> **Delivery Model**: Phased foundation (Phases 1–4) followed by **5-Part Paired Feature Screen Delivery (Phase 5: 5.1 through 5.5)**, each grouping 2 complementary features with a dedicated review gate.

---

## 1. System Architecture & Standards

```mermaid
flowchart TD
    Client["React 18 + Vite (Frontend)<br/>Port 4501 | Tailwind CSS | Inter + Geist Mono"]
    API["Express.js REST API (Backend)<br/>Port 4500 | JWT Auth | CORS | node-postgres"]
    DB[("PostgreSQL 16 Database<br/>Port 5434 | Docker Compose | UUID PKs")]

    Client -->|"REST / JSON (Bearer JWT)"| API
    API -->|"Connection Pool (pg)"| DB

    subgraph "Design Standards"
        D1["Tactile Industrial Soft UI"]
        D2["12% Philippine Statutory VAT"]
        D3["Realistic PHP Pricing (₱120 - ₱750)"]
        D4["Slide-in Drawers for CRUD"]
        D5["Centered Modals for Payment / Thermal Print"]
        D6["Immutable Audit Ledger (stock_movements)"]
    end
```

### Core Architecture Rules
1. **Primary Keys:** `UUID` (`gen_random_uuid()`) for all transactional and domain entities; uppercase natural string codes for reference tables (`roles(code)`, `movement_types(code)`, etc.).
2. **Atomic Inventory Transactions:** POS checkout decrements stock and logs movements in a single PostgreSQL transaction (`BEGIN ... COMMIT`). Stock balances strictly cannot fall below zero.
3. **Price & Cost Freezing:** `order_items` freezes `unit_cost_at_sale` and `unit_price_at_sale` at the moment of checkout.
4. **Localization & VAT:** Currency formatted as Philippine Peso (`₱`) with statutory **12% VAT** and cash tender quick bills: **Exact**, **₱100**, **₱200**, **₱500**, **₱1,000**.
5. **UI Architecture:** All CRUD forms live in slide-in right drawers; high-focus operations (Payment, Thermal Receipt, Void Confirmation) use centered modals.

---

## 2. Implementation Phases Overview

| Phase | Title | Primary Objective | Deliverables |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **Environment & Foundation Setup** | Infrastructure, backend boilerplate, and frontend baseline | Docker Postgres on `5434`, Express API on `4500`, React Vite on `4501`, Tailwind tokens |
| **Phase 2** | **Database Modeling & Migrations** | Complete relational schema and educational seed data | Idempotent SQL migrations, reference seeds, realistic Philippine café menu seeds (₱120–₱750) |
| **Phase 3** | **Backend REST API & Services** | ACID business logic, authentication, and inventory transactions | Auth JWT, Catalog CRUD, POS checkout transaction, Void restock, PO intake |
| **Phase 4** | **Frontend Component Library** | Shared UI components matching the approved prototype | AppShell with collapsible sidebar & hamburger, Drawer, Modal, Kebab menu (`⋮`), SvgIcons |
| **Phase 5** | **5-Part Paired Screen Delivery** | **5 focused parts, each pairing 2 related screens with a review gate** | Parts 5.1 to 5.5 (10 screens total, 2 per part), each with a dedicated review gate |
| **Phase 6** | **End-to-End Verification** | Quality assurance, RBAC audit, and documentation | Feature test checklist, print layout verification, student walkthrough guide |

---

## 3. Detailed Foundation Phases (Phases 1 to 4)

---

### Phase 1: Environment & Foundation Setup
* [x] **1.1. PostgreSQL Service:**
  * Launch PostgreSQL 16 container via `docker-compose.yml` on port `5434:5432`.
  * Validate container health with `docker-compose ps`.
* [x] **1.2. Backend Scaffolding (`backend/`):**
  * Initialize Node project with `express`, `pg`, `cors`, `dotenv`, `jsonwebtoken`, `bcryptjs`, `morgan`.
  * Create `src/config/db.js` with `pg.Pool` connection pooling and environment fallbacks.
  * Create `src/server.js` with error handling, JSON body parsing, and `GET /api/health` endpoint.
  * Configure `npm run dev` with nodemon.
* [x] **1.3. Frontend Scaffolding (`frontend/`):**
  * Initialize React 18 with Vite (`npm create vite@latest frontend -- --template react`).
  * Install and configure Tailwind CSS with Copper Crema design tokens:
    * `copper`: `#D97706`, `copper-dark`: `#B45309`, `copper-light`: `#FEF3C7`
    * `teal`: `#0F766E`, `teal-dark`: `#0D5C75`, `teal-light`: `#F0FDFA`
    * `bean`: `#4A2E18`, `slate`: `#111827`, `canvas`: `#FAF8F5`, `border`: `#E7E5E4`
  * Add Google Fonts: *Inter* (sans) and *Geist Mono* / *Roboto Mono* (tabular numbers).
  * Setup Axios / Fetch API client utility targeting `http://localhost:4500/api`.
* [x] **1.4. Baseline Verification:**
  * Confirm frontend reaches `GET /api/health` and displays database connection status.

---

### Phase 2: Database Modeling, Migrations & Seeds
* [x] **2.1. Reference Tables:**
  * `roles(code, name, description)`: `ADMIN`, `CASHIER`.
  * `genders(code, name)`: `MALE`, `FEMALE`, `NON_BINARY`, `PREFER_NOT_TO_SAY`.
  * `movement_types(code, name)`: `RESTOCK`, `SALE`, `DAMAGE`, `EXPIRED`, `AUDIT_CORRECTION`, `SALE_RETURN`.
  * `payment_methods(code, name)`: `CASH`, `CARD`, `DIGITAL_WALLET`.
  * `order_statuses(code, name)`: `COMPLETED`, `CANCELLED`.
  * `po_statuses(code, name)`: `PENDING`, `RECEIVED`, `CANCELLED`.
* [x] **2.2. Domain Tables:**
  * `users(id UUID, name, email UNIQUE, password_hash, role_code, is_active, created_at)`.
  * `categories(id UUID, name, code UNIQUE, color_hex, display_order, is_active)`.
  * `products(id UUID, category_id, name, sku UNIQUE, cost_price, selling_price, stock_quantity, reorder_threshold, image_url, is_active)`.
  * `customers(id UUID, name, phone UNIQUE, email, gender_code, loyalty_points, total_spent, is_active)`.
  * `suppliers(id UUID, company_name, contact_person, phone, email, address, is_active)`.
* [x] **2.3. Transactional & Audit Tables:**
  * `orders(id UUID, order_number UNIQUE, cashier_id, customer_id, payment_method_code, subtotal, discount_pct, discount_amount, tax_amount, total_amount, amount_tendered, change_amount, card_auth_ref, status_code, void_reason, voided_by, created_at)`.
  * `order_items(id UUID, order_id, product_id, item_name, quantity, unit_cost_at_sale, unit_price_at_sale, line_total)`.
  * `stock_movements(id UUID, product_id, movement_type_code, quantity_delta, balance_before, balance_after, user_id, order_id, po_id, reason_notes, created_at)` *(Append-only immutable audit ledger)*.
  * `purchase_orders(id UUID, po_number UNIQUE, supplier_id, created_by, status_code, total_cost, received_at, created_at)`.
  * `purchase_order_items(id UUID, po_id, product_id, quantity, unit_cost, line_total)`.
  * `store_settings(id INT PK, store_name, address, phone, tax_rate_pct, receipt_header, receipt_footer)` *(default tax_rate_pct: 12.00)*.
* [x] **2.4. Realistic Philippine Café Seed Scripts:**
  * Password hashes for demo accounts (`admin@coppercrema.com` / `Admin123!`, `barista@coppercrema.com` / `Barista123!`).
  * 5 Categories (*Hot Espresso, Cold Drinks, Bakery & Pastries, Sandwiches & Bites, Retail Whole Bean*).
  * 20 realistic café products with SKU codes, recipe costs, and Philippine Peso retail pricing:
    * *Espresso / Americano:* ₱120 – ₱140 (Cost: ₱30 – ₱35)
    * *Flat White / Latte:* ₱165 – ₱185 (Cost: ₱45 – ₱55)
    * *Cold Brew / Nitro:* ₱175 – ₱195 (Cost: ₱40 – ₱50)
    * *Bakery (Butter Croissant, Babka):* ₱130 – ₱160 (Cost: ₱45 – ₱60)
    * *Sandwiches (Panini, Truffle Melt):* ₱260 – ₱320 (Cost: ₱95 – ₱120)
    * *Retail Whole Bean (250g):* ₱650 – ₱750 (Cost: ₱280 – ₱340)
  * Initial suppliers, active purchase orders, and seed customers.

---

### Phase 3: Backend REST API & Business Logic
* [x] **3.1. Authentication & RBAC Middleware:**
  * `POST /api/auth/login`: Email + password verification, JWT generation.
  * `GET /api/auth/me`: Current session validation.
  * Middleware: `requireAuth`, `requireRole('ADMIN')`.
* [x] **3.2. Catalog & Products API:**
  * `GET /api/categories`, `POST /api/categories`, `PUT /api/categories/:id`.
  * `GET /api/products`, `POST /api/products` (with margin validation: retail > cost), `PUT /api/products/:id`.
  * Auto-SKU generation endpoint or helper.
* [x] **3.3. Inventory & Audit Ledger API:**
  * `GET /api/inventory`: Current balances, low-stock warnings, reorder thresholds.
  * `POST /api/inventory/adjust`: Manual adjustment enforcing notes $\ge 5$ characters for write-offs and ledger logging.
  * `GET /api/inventory/movements`: Immutable stock movement audit log with filtering.
* [x] **3.4. POS Checkout Transaction Service (ACID):**
  * `POST /api/orders`: Single database transaction:
    1. Lock product rows with `SELECT ... FOR UPDATE`.
    2. Check stock sufficiency (cannot go negative).
    3. Insert `orders` and `order_items` (freezing price/cost, 12% statutory VAT).
    4. Decrement inventory and append to `stock_movements`.
    5. Increment customer loyalty points ($1\text{ pt per } \text{₱}1$) and total spend.
* [x] **3.5. Sales History & Voiding API:**
  * `GET /api/orders`: Paginated past orders with search and status filters.
  * `GET /api/orders/:id`: Itemized order breakdown.
  * `POST /api/orders/:id/void`: Admin-only; reverts status to `CANCELLED`, restores inventory via `SALE_RETURN` movements, deducts awarded loyalty points.
* [x] **3.6. Customers, Suppliers & Procurement API:**
  * Customer CRUD and search by phone/name.
  * Supplier CRUD and PO management (`POST /api/purchase-orders`, `POST /api/purchase-orders/:id/receive`).

---

### Phase 4: Frontend Reusable Component Library
* [ ] **4.1. Layout Shells:**
  * `AppShell`: 230px collapsible dark slate sidebar (`#111827`) with inline hamburger toggle, group headers (`Catalog`, `Sales`, `Admin`), active pill indicator, and topbar.
  * `PosShell`: Clean top register header with live search, exit button, and cashier profile.
* [ ] **4.2. Drawers & Modals:**
  * `Drawer`: Slide-in right panel (400–480px) for all CRUD forms (*Add Product, Edit Stock, Add Customer, Create PO, Add Staff*) with sticky actions.
  * `Modal`: Centered popover with backdrop blur for *Payment Tender*, *80mm Thermal Receipt*, and *Confirmations*.
* [ ] **4.3. UI Controls & Indicators:**
  * `KebabMenu` (`⋮`): Universal dropdown menu for table rows.
  * `ToastProvider`: Stacked auto-dismiss notifications (Success, Warning, Error, Info).
  * `SvgIcon`: Flat 1.8px-stroke icon set matching prototype (zero emojis).
  * `ImageDropzone`: Drag-and-drop file upload with FileReader preview.
  * Monospace price formatters with `₱` currency symbol.

---

## 4. Phase 5: 5-Part Paired Screen Delivery (2 Features Per Part)

The 10 prototype screens are grouped into **5 logical pairs**. Each pair is delivered as a cohesive milestone and verified at a dedicated **Review Gate** before moving forward:

```mermaid
flowchart TD
    P4["Phase 4: Component Library Complete"] --> P51["Part 5.1: POS Register & Sales History (Front-of-House)"]
    P51 --> G51["Review Gate 5.1: Live Checkout, 80mm Print & Void Restock"]
    G51 --> P52["Part 5.2: Catalog Management & Inventory Control (Store Operations)"]
    P52 --> G52["Review Gate 5.2: Menu CRUD, Image Dropzone & Stock Audit"]
    G52 --> P53["Part 5.3: Customer Loyalty & Supplier Procurement (Relationships)"]
    P53 --> G53["Review Gate 5.3: Loyalty Points Accrual & PO Receiving"]
    G53 --> P54["Part 5.4: Analytics Dashboard & Store Settings (Administration)"]
    P54 --> G54["Review Gate 5.4: KPI Reports & 12% VAT Receipt Config"]
    G54 --> P55["Part 5.5: Login Authentication & Staff RBAC (Security)"]
    P55 --> G55["Review Gate 5.5: Role Permissions & Access Control"]
    G55 --> P6["Phase 6: End-to-End Verification & Walkthrough"]
```

---

### Part 5.1: Front-of-House — POS Register Terminal & Sales History
* **Screen 1: POS Register Terminal (`POS.dc.html` standard)**
  * Dedicated full-screen `PosShell`.
  * Category filter ribbon with live stock strip (`X in stock • Y low stock • Z out`).
  * 4-column product grid with numeric stock badges and flat coffee bean placeholder glyph.
  * Active Cart dock: Quantity steppers (`[-]`/`[+]`), line trash icon, discount slider (0–25%), 12% VAT calculation.
  * Payment Tender Modal: Philippine Peso cash quick bills (**Exact**, **₱100**, **₱200**, **₱500**, **₱1,000**), live change calculation, Card reference, Digital Wallet QR.
  * 80mm ESC/POS Thermal Receipt Modal with `@media print` browser trigger.
* **Screen 2: Sales Transaction History & Supervisor Void (`SalesHistory.dc.html` standard)**
  * Sales history table with order number, cashier, customer, payment tender, and status badge.
  * Order Inspection Slide-in Drawer showing frozen unit prices, subtotal, 12% VAT, and tender details.
  * Reprint Receipt button triggering the 80mm ESC/POS modal.
  * Admin-only "Void Order" button opening a confirmation prompt requiring a minimum 5-character reason, returning items to stock.
* 🛑 **Review Gate 5.1:** User tests active checkout, tenders cash in ₱, verifies change calculation, verifies stock decrement, tests 80mm receipt printing, inspects the sale in Sales History, reprints the receipt, and executes an Admin void with auto-restock.

---

### Part 5.2: Store Operations — Catalog Management & Inventory Control
* **Screen 3: Category & Product Catalog Management (`Catalog.dc.html` standard)**
  * Products listing table with SKU, category badge, unit cost, retail price, and profit margin percentage.
  * Real-time below-cost loss warning alert banner.
  * Slide-in Right Drawer for Add/Edit Product with drag-and-drop image dropzone (FileReader preview).
  * Manage Categories modal.
  * Universal `⋮` Kebab action menu on each row (*Edit, Duplicate, Deactivate*).
* **Screen 4: Inventory Control & Stock Audit Ledger (`Inventory.dc.html` standard)**
  * Live physical inventory table with reorder thresholds and low-stock filter pills (*All, Low Stock, Out of Stock*).
  * "Edit Stock" Slide-in Drawer with Movement Type selector (`RESTOCK`, `DAMAGE`, `EXPIRED`, `AUDIT_CORRECTION`) and mandatory notes ($\ge 5$ chars).
  * Full-screen Audit Movement Log Modal displaying complete chronological history.
* 🛑 **Review Gate 5.2:** User creates a new category, adds a coffee drink with image upload, tests margin loss alert, tests low-stock badge, performs an inventory write-off in the drawer, and inspects the immutable ledger entry.

---

### Part 5.3: Stakeholder Relationships — Customer Loyalty & Supplier Procurement
* **Screen 5: Customer Loyalty CRM (`Customers.dc.html` standard)**
  * Customer directory table with loyalty points, total spent (₱), and order count.
  * Add Customer Slide-in Drawer.
  * POS integration: Customer dock with member phone lookup and inline "+ Quick Register" drawer during checkout.
* **Screen 6: Suppliers, Procurement & PO Intake (`Suppliers.dc.html` standard)**
  * Supplier directory table.
  * Purchase orders table with status badges (`PENDING` vs `RECEIVED`).
  * Create PO Slide-in Drawer with dynamic multi-line item selector and live total calculation.
  * "Receive Shipment" action with confirmation prompt that auto-updates inventory.
* 🛑 **Review Gate 5.3:** User registers a customer, attaches them to a POS sale, verifies loyalty points are accrued at 1 pt per ₱1, creates a Purchase Order for beans/pastries, executes "Receive Shipment", and confirms inventory balances increase.

---

### Part 5.4: Executive Oversight — Analytics Dashboard & Store Settings
* **Screen 7: Executive Analytics Dashboard (`Dashboard.dc.html` standard)**
  * 4 KPI Summary Cards (*Gross Sales in ₱, Completed Orders, Low Stock Alerts, Active Products*).
  * 7-Day Revenue Trend Bar Chart with warm amber gradient bars.
  * Top 5 Best-Selling Products Leaderboard.
  * Timeframe selector buttons (*Today, Last 7 Days, This Month*).
* **Screen 8: Store Settings & Receipts (`Settings.dc.html` standard)**
  * Store profile details, 12% statutory VAT rate configuration, and receipt header/footer customizer.
  * Live thermal receipt preview reflecting store configuration changes.
* 🛑 **Review Gate 5.4:** User toggles timeframes on Dashboard, verifies revenue matches completed sales, updates receipt footer text, changes VAT rate, and verifies changes print on subsequent receipts.

---

### Part 5.5: System Security — Authentication, Staff & Access Control
* **Screen 9: Login & Session Management (`Main.dc.html` standard)**
  * Split-screen layout (form on left, dark coffee gradient on right).
  * Email + password input with eye-icon visibility toggle.
  * "Remember this terminal" checkbox and demo role quick-switch buttons (`Admin` vs `Cashier`).
* **Screen 10: Staff Management & RBAC Enforcement (`Staff.dc.html` standard)**
  * Staff accounts listing with Administrator vs. Cashier role assignment.
  * Add/Edit Staff Slide-in Drawer and password reset modal.
  * Role Enforcement: Barista/Cashier role locked to POS and Sales History only (Admin navigation links disabled).
* 🛑 **Review Gate 5.5:** User logs in as Barista, verifies restricted views are blocked, switches to Admin, edits staff roles, and verifies session persistence.

---

## 5. Phase 6: End-to-End Verification & Educational Walkthrough
* [x] **6.1. Acceptance Criteria Verification:** Verify all 9 functional specs in [`docs/features/`](./docs/features/) against acceptance criteria.
* [x] **6.2. RBAC Security Audit:** Test that Cashier cannot access Dashboard, Catalog edits, Inventory edits, Suppliers, or Void orders.
* [x] **6.3. ACID Stock Integrity Test:** Verify concurrent checkouts cannot cause negative stock (zero-floor protection validated).
* [x] **6.4. Thermal Print Test:** Verify receipt formatting matches 80mm width in browser print preview.
* [x] **6.5. Student Walkthrough Guide:** Update [`HOW_TO_RUN.md`](./HOW_TO_RUN.md) with full local setup steps.
