# Copper Crema Coffee — Comprehensive System & UX Design Specification

## 1. Executive Architecture Overview
This document specifies the end-to-end user experience (UX), layout wireframes, frontend state architecture, and transactional database lifecycles for **Copper Crema Coffee POS & Inventory Management System**.

### Technology Architecture
- **Frontend Client:** React 18 (SPA) + Tailwind CSS + Lucide Icons + Vite
- **Backend API:** Node.js + Express.js (Modular Controllers, Services, Middleware)
- **Database Engine:** PostgreSQL 16 (UUID primary keys, natural `code` reference PKs, ACID transactions)
- **Visual Palette:** Copper Crema Amber (`#D97706`), Craft Deep Teal (`#0F766E`), Roasted Bean Brown (`#4A2E18`), Deep Matte Slate (`#111827`), Warm Canvas (`#FAF8F5`).

---

## 2. System Architecture & Relational Topology

```mermaid
flowchart TB
    subgraph Client["React 18 Frontend Client"]
        AuthView[Authentication & OTP Screens]
        POSView[POS Checkout & Cart Terminal]
        CatalogView[Product & Category Catalog]
        InvView[Inventory Ledger & Adjustments]
        SalesView[Sales History & Order Detail]
        DashView[Analytics & Reports Dashboard]
        CustView[Customer CRM & Member Search]
        ProcureView[Supplier & Purchase Orders]
    end

    subgraph API["Express.js RESTful API Backend"]
        AuthMW[Auth Middleware: JWT & Role Guard]
        Router[API Route Controllers]
        TxService[Transactional Services: ACID Atomic Blocks]
    end

    subgraph DB["PostgreSQL 16 Database"]
        RefTables[(Reference Tables: roles, genders, movement_types, payment_methods, order_statuses)]
        MasterData[(Master Data: users, categories, products, customers, suppliers)]
        Ledgers[(Transactional Ledgers: inventory, stock_movements, orders, order_items, purchase_orders)]
    end

    Client <==>|REST API (JSON) + Bearer JWT| AuthMW
    AuthMW --> Router
    Router --> TxService
    TxService <--> RefTables
    TxService <--> MasterData
    TxService <--> Ledgers
```

---

## 3. Screen-by-Screen Layout Blueprints

### Screen 1: Authentication & Login (`/login`)
A distraction-free, responsive split layout optimized for security and ease of entry.

```
+------------------------------------+------------------------------------+
|                                    |                                    |
|       [ COPPER CREMA LOGO ]        |           COPPER CREMA             |
|                                    |        COFFEE & ROASTERY           |
|         Welcome Barista / Admin    |                                    |
|                                    |   "Crafted with passion. Every     |
|   Email Address                    |    cup, every bean, every sale."   |
|   [ barista@coppercrema.com      ] |                                    |
|                                    |   [ High-resolution photo of       |
|   Password                         |     espresso pull with rich        |
|   [ **********                (o)] |     crema and dark beans ]         |
|                                    |                                    |
|   [x] Remember this terminal       |                                    |
|   [ Forgot password? (OTP) ]       |                                    |
|                                    |                                    |
|   [    SIGN IN TO REGISTER   ]     |                                    |
|                                    |                                    |
+------------------------------------+------------------------------------+
```
- **Key Interactivity:** Eye-icon toggle reveals plaintext password; redirects Admins to `/dashboard` and Cashiers to `/pos`.

---

### Screen 2: POS Checkout Terminal (`/pos`)
The primary high-velocity workspace for cashiers and baristas during rush periods.

```
+-------------------------------------------------------------------------------------------------+
| [LOGO] Copper Crema POS | [Search menu or scan barcode...] | Terminal: Register 1 | Jane (Cashier)|
+-------------------------------------------------------------------------------------------------+
| CATEGORIES: [ (All) ] [ Hot Brews ] [ Iced Drinks ] [ Pastries ] [ Sandwiches ] [ Whole Beans ] |
+--------------------------------------------------------------------+----------------------------+
| PRODUCT GRID (Responsive 4-column cards)                           | ACTIVE SALE CART           |
| +-----------------+ +-----------------+ +-----------------+        | Customer: Jane Doe [Remove]|
| | [Croissant.jpg] | | [FlatWhite.jpg] | | [ColdBrew.jpg]  |        | -------------------------- |
| | Almond Croisant | | Oat Flat White  | | Nitro Cold Brew |        | 2x Oat Flat White   $11.00 |
| | Bakery          | | Hot Espresso    | | Cold Drinks     |        |    [-] 2 [+] (Trash)       |
| | $4.25  [InStock]| | $5.50  [InStock]| | $4.75  [InStock]|        | 1x Almond Croissant  $4.25 |
| +-----------------+ +-----------------+ +-----------------+        |    [-] 1 [+] (Trash)       |
| +-----------------+ +-----------------+ +-----------------+        | 1x Whole Bean 250g  $18.00 |
| | [Bean250g.jpg]  | | [Panini.jpg]    | | [Matcha.jpg]    |        |    [-] 1 [+] (Trash)       |
| | Signature 250g  | | Sourdough Panini| | Iced Matcha     |        | -------------------------- |
| | Retail Beans    | | Bites           | | Cold Drinks     |        | Subtotal:           $33.25 |
| | $18.00 [Low: 3] | | $8.50  [InStock]| | $5.25  [InStock]|        | Tax (10%):           $3.33 |
| +-----------------+ +-----------------+ +-----------------+        | TOTAL:              $36.58 |
|                                                                    | [ Clear Cart ]             |
|                                                                    | [ PROCEED TO PAYMENT ($) ] |
+--------------------------------------------------------------------+----------------------------+
```

---

### Screen 3: Payment Tender Modal (`/pos/checkout`)
Opened via the Copper CTA button; enforces accurate cash change and multi-tender tracking.

```
+-----------------------------------------------------------------------+
| PAYABLE BALANCE: $36.58                                           [X] |
+-----------------------------------------------------------------------+
| Select Tender Method:                                                 |
| [  (•) CASH  ]       [  ( ) CREDIT / DEBIT  ]       [  ( ) DIGITAL QR  ]
|                                                                       |
| Quick Denomination Bills:                                             |
| [ Exact ($36.58) ]  [ +$10 ($40.00) ]  [ $50.00 Bill ]  [ $100.00 Bill ]
|                                                                       |
| Amount Tendered: [ $50.00                  ]                          |
| --------------------------------------------------------------------- |
| CHANGE DUE TO CUSTOMER:                                       $13.42  |
| --------------------------------------------------------------------- |
| [ Cancel ]                                   [ COMPLETE SALE & PRINT ] |
+-----------------------------------------------------------------------+
```

---

### Screen 4: Inventory Control & Stock Adjustment (`/inventory`)
Auditable inventory management with visual status badging and modal adjustment flows.

```
+-------------------------------------------------------------------------------------------------+
| INVENTORY CONTROL | Filter: [ All Items ] [ Low Stock Only (3) ] [ Out of Stock (0) ]           |
+-------------------------------------------------------------------------------------------------+
| Product Name                SKU         Category       Stock   Reorder   Status      Action     |
| ----------------------------------------------------------------------------------------------- |
| Signature Blend 250g        CC-RET-001  Retail Beans    3       10       [Low Stock] [ Adjust ] |
| Oat Milk Barista Edition 1L CC-ING-014  Ingredients    48       20       [In Stock]  [ Adjust ] |
| Almond Croissant            CC-BAK-003  Bakery          8       12       [Low Stock] [ Adjust ] |
| Colombian Geisha 250g       CC-RET-004  Retail Beans   15        5       [In Stock]  [ Adjust ] |
+-------------------------------------------------------------------------------------------------+
```
- **Modal Adjustment:** Staff selects reason (`RESTOCK`, `DAMAGE`, `EXPIRED`, `AUDIT_COUNT`), inputs quantity, and types required audit notes.

---

### Screen 5: Sales History & Order Detail (`/sales`)
Complete historical receipt archive with inspection drawers and admin-protected order voids.

```
+-------------------------------------------------------------------------------------------------+
| SALES TRANSACTION HISTORY | Search: [ ORD-2026... ] | Date: [ Today ] | Status: [ All ]         |
+-------------------------------------------------------------------------------------------------+
| Date & Time          Order Number        Cashier     Items  Total    Tender  Status    Actions  |
| ----------------------------------------------------------------------------------------------- |
| 2026-11-05 16:45:10  ORD-20261105-0001   Jane Doe    4      $41.80   CASH    [COMPL]   [View]   |
| 2026-11-05 16:32:04  ORD-20261105-0002   Marcus V.   1      $5.50    CARD    [COMPL]   [View]   |
| 2026-11-05 15:10:22  ORD-20261105-0003   Jane Doe    2      $9.75    CASH    [VOID]    [View]   |
+-------------------------------------------------------------------------------------------------+
```
- **Order Detail Drawer:** Displays line items with locked historical unit prices. Admin has access to **"Void Order"** with automatic inventory rollback.

---

### Screen 6: Dashboard & Analytics (`/dashboard`)
Executive overview for store managers to analyze revenue trends and best sellers.

```
+-------------------------------------------------------------------------------------------------+
| COPPER CREMA ANALYTICS | Timeframe: [ Today ] [ Last 7 Days (Default) ] [ This Month ]          |
+-------------------------------------------------------------------------------------------------+
| [ Today's Revenue ]    [ Today's Orders ]    [ Low Stock Alerts ]    [ Active Menu Items ]      |
|    $1,482.50                  114                     3                       42                |
+---------------------------------------------+---------------------------------------------------+
| 7-DAY SALES REVENUE TREND                   | TOP 5 BEST-SELLING PRODUCTS                       |
| $2000 |         __                          | 1. Vanilla Oat Flat White      184 cups ($1,012)  |
| $1500 |    /\  /  \    /\                   | 2. Cold Brew 16oz              142 cups ($674.50) |
| $1000 |   /  \/    \  /  \                  | 3. Almond Croissant             98 pcs  ($416.50) |
|  $500 | _/          \/    \                 | 4. Signature Blend 250g         34 bags ($612.00) |
|       +--------------------                 | 5. Sourdough Panini             28 pcs  ($238.00) |
|        Thu Fri Sat Sun Mon Tue Wed          |                                                   |
+---------------------------------------------+---------------------------------------------------+
```

---

## 4. Frontend State Management Architecture

```mermaid
flowchart TD
    subgraph ZustandStores["Global State Stores (Zustand)"]
        AuthStore["useAuthStore: user, token, role_code, isAuthenticated"]
        CartStore["useCartStore: items, customer, discount, subtotal, tax, total"]
        CatalogStore["useCatalogStore: categories, products, activeCategory, search"]
        UIStore["useUIStore: isPaymentModalOpen, isReceiptOpen, toastQueue"]
    end

    subgraph ViewConsumers["Components & Hooks"]
        NavbarComp[Top Navbar Component]
        GridComp[Product Grid Component]
        CartSidebarComp[Cart Sidebar Component]
        PaymentModalComp[Payment Modal Component]
    end

    AuthStore --> NavbarComp
    CatalogStore --> GridComp
    CartStore --> GridComp
    CartStore --> CartSidebarComp
    CartStore --> PaymentModalComp
    UIStore --> PaymentModalComp
```

---

## 5. Transactional Database State Machines & ACID Flowcharts

### 5.1 POS Checkout Execution (ACID Invariant)
```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant Frontend as POS Client
    participant API as Express API (/api/orders)
    participant DB as PostgreSQL 16

    Cashier->>Frontend: Clicks "Complete Sale"
    Frontend->>API: POST /api/orders (cart payload, cashier_id, tender)
    API->>DB: BEGIN TRANSACTION
    API->>DB: Check & Lock current stock: SELECT * FROM inventory WHERE product_id IN (...) FOR UPDATE
    alt Insufficient Stock Detected
        DB-->>API: Stock < Quantity Requested
        API->>DB: ROLLBACK
        API-->>Frontend: HTTP 400 "Insufficient stock for [Item]"
    else Stock Available
        API->>DB: INSERT INTO orders (...) RETURNING id, order_number
        API->>DB: INSERT INTO order_items (...) VALUES (...)
        API->>DB: UPDATE inventory SET quantity_on_hand = quantity_on_hand - qty
        API->>DB: INSERT INTO stock_movements (type='SALE', ref=order_number)
        alt Customer Linked
            API->>DB: UPDATE customers SET loyalty_points = loyalty_points + points
        end
        API->>DB: COMMIT
        API-->>Frontend: HTTP 201 Created (order, receipt data)
        Frontend-->>Cashier: Display Success Modal & Trigger Print
    end
```

---

### 5.2 Order Void / Cancellation Lifecycle
```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant Frontend as Sales History View
    participant API as Express API (/api/orders/:id/void)
    participant DB as PostgreSQL 16

    Admin->>Frontend: Enters cancellation reason & clicks "Confirm Void"
    Frontend->>API: POST /api/orders/:id/void (reason)
    API->>DB: BEGIN TRANSACTION
    API->>DB: Validate order status == 'COMPLETED'
    API->>DB: UPDATE orders SET order_status_code = 'CANCELLED', cancelled_reason = ...
    API->>DB: Fetch order line items
    loop For Each Line Item
        API->>DB: UPDATE inventory SET quantity_on_hand = quantity_on_hand + item.quantity
        API->>DB: INSERT INTO stock_movements (type='SALE_RETURN', ref='VOID:'||order_number)
    end
    alt Customer Was Linked
        API->>DB: UPDATE customers SET loyalty_points = loyalty_points - earned_points
    end
    API->>DB: COMMIT
    API-->>Frontend: HTTP 200 OK (Voided order record)
    Frontend-->>Admin: Show Success Toast & Update Status Badge to CANCELLED
```

---

## 6. Implementation Readiness
With **`brand.md`**, **`design-system.md`**, and **`design.md`** established:
- All 9 feature requirement documents in `docs/features/` are 100% synchronized.
- Colors, component states, wireframes, and database transaction lifecycles are explicitly defined with zero gaps.
