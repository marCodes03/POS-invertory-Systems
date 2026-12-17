# Copper Crema Coffee — POS & Inventory Management System

> **A student-friendly, enterprise-grade Point of Sale (POS) and Inventory Management System designed for modern specialty cafés and retail businesses.**  
> Built with **React 18**, **Express.js**, **PostgreSQL 16**, and **Tailwind CSS**.

---

## ☕ About the Project

**Copper Crema Coffee POS** demonstrates how a modern retail and café management system functions under the hood. It teaches students fundamental full-stack software engineering concepts:
- **Relational Data Modeling:** UUID primary keys, natural string codes for reference tables, and historical pricing preservation.
- **ACID Database Transactions:** Ensuring that sales deductions, returns, and inventory receiving operations execute atomically (`BEGIN ... COMMIT / ROLLBACK`) to eliminate race conditions and stock discrepancies.
- **Role-Based Access Control (RBAC):** Clean segregation between Baristas/Cashiers (front-of-house checkout and sales) and Store Managers/Admins (inventory adjustments, procurement, staff management, and financial analytics).
- **Modern Touch-First UX:** An ergonomic, touch-friendly POS terminal optimized for rush-hour speed with real-time cart state management, barcode scanner hooks, quick cash bills, and `@media print` thermal receipts.

---

## 🎨 Visual Identity & Brand

- **Color Palette:** Warm Copper Crema (`#D97706`), Craft Deep Teal (`#0F766E`), Roasted Bean Brown (`#4A2E18`), Deep Matte Slate (`#111827`), and Warm Canvas (`#FAF8F5`).
- **Brand Guide:** Full details in [`brand.md`](./brand.md).
- **Master Implementation Plan:** Full details in [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md).
- **Design Tokens & UI Specs:** Full details in [`docs/design/design-system.md`](./docs/design/design-system.md).
- **System Architecture & Wireframes:** Full details in [`docs/design/design.md`](./docs/design/design.md).

---

## 🐳 Running with Docker (Recommended)

Run the entire full-stack system (PostgreSQL 16 + Express API + Nginx React Frontend) in isolated Docker containers:

```powershell
# 1. Build images and start all 3 services in the background
docker compose up -d --build

# 2. Apply database migrations and realistic Philippine café seeds
docker compose exec backend npm run db:migrate
docker compose exec backend npm run db:seed

# 3. Check health and running status of all containers
docker compose ps
```

### Access URLs:
* **Frontend Web Application:** [http://localhost:4501](http://localhost:4501)
* **Backend REST API:** [http://localhost:4500](http://localhost:4500)
* **API Health Check:** [http://localhost:4500/api/health](http://localhost:4500/api/health)
* **PostgreSQL 16 Port:** `5434` (mapped to internal `5432`)

### Common Docker Commands:
```powershell
# View live logs for all services
docker compose logs -f

# View logs for a specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres

# Stop all containers (preserves database volume)
docker compose down

# Stop all containers and wipe database volume (full reset)
docker compose down -v
```

---

## 💻 Local Development Without Docker

If you prefer running Node.js and Vite natively on your machine:

### 1. Start the Database Only (Docker)
```powershell
docker compose up -d postgres
```
*PostgreSQL runs on host port **`5434`**.*

### 2. Start the Backend API (Express.js)
```powershell
cd backend
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```
*API will run on **`http://localhost:4500`** with auto-reload.*

### 3. Start the Frontend Client (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
*Frontend will run on **`http://localhost:4501`**.*

---

## 🔑 Default Seed Logins

| Role | Email | Password | Landing Page | Accessible Modules |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin@coppercrema.com` | `Admin123!` | `/dashboard` | Full system access (Analytics, Inventory, Catalog, Suppliers, Users, Settings) |
| **Barista / Cashier** | `barista@coppercrema.com` | `Barista123!` | `/pos` | Front-of-house checkout, cart management, sales history, and profile |

---

## 📚 9-Module Feature Roadmap

Every module is specified with user stories, acceptance criteria, and SQL migrations:

1. 📄 **[Module 1: Authentication & User Management](docs/features/01-auth-and-user-management/auth-and-user-management.md)**  
   *Email-based login, eye-icon visibility toggle, reference-driven roles (`ADMIN`, `CASHIER`), biographical fields, and email OTP recovery.*
2. 📄 **[Module 2: Category & Product Catalog](docs/features/02-category-and-product-catalog/category-and-product-catalog.md)**  
   *UUID-keyed products, categories, SKU auto-generation, scanner inputs, cost vs selling margins, and reorder levels.*
3. 📄 **[Module 3: Inventory Control & Stock Adjustments](docs/features/03-inventory-control-and-stock-adjustments/inventory-control-and-stock-adjustments.md)**  
   *Active stock tracking, movement types (`RESTOCK`, `DAMAGE`, `EXPIRED`, `AUDIT_COUNT`), and immutable audit ledgers.*
4. 📄 **[Module 4: POS Checkout Terminal](docs/features/04-pos-checkout-terminal/pos-checkout-terminal.md)**  
   *Touch grid, barcode scanning, cart state, cash/card/QR tenders, change computation, and atomic checkout transactions.*
5. 📄 **[Module 5: Sales History & Order Details](docs/features/05-sales-history-and-order-details/sales-history-and-order-details.md)**  
   *Order lookup, line item inspection, historical pricing preservation, receipt reprint, and admin order voids with auto-restock.*
6. 📄 **[Module 6: Dashboard & Quick Reports](docs/features/06-dashboard-and-quick-reports/dashboard-and-quick-reports.md)**  
   *Executive KPI metric cards, 7-day revenue trend chart, top 5 best sellers, and category sales share.*
7. 📄 **[Module 7: Receipt Generation & Printing](docs/features/07-receipt-generation-and-printing/receipt-generation-and-printing.md)**  
   *Thermal 80mm/58mm CSS `@media print` layout, customizable store profile settings, and duplicate watermarks.*
8. 📄 **[Module 8: Customer Management (Lite CRM)](docs/features/08-customer-management/customer-management.md)**  
   *Customer directory, POS quick search by phone, inline quick-add customer modal at checkout, and automated loyalty points ($1 = 1 pt).*
9. 📄 **[Module 9: Supplier & Procurement / Restocking](docs/features/09-supplier-and-procurement/supplier-and-procurement.md)**  
   *Supplier directory, purchase order creation with unit buy-cost, receiving shipments, and atomic inventory inflow.*

---

## 📁 Repository Structure

```
POS invertory Systems/
├── brand.md                              # Brand identity & design tokens guide
├── CLAUDE.md                             # AI operating & development guide
├── docker-compose.yml                    # PostgreSQL 16 & full stack compose
├── HOW_TO_RUN.md                         # Run & setup instructions for students
├── README.md                             # Project overview & documentation index
├── .gitignore                            # Standard gitignore
├── docs/
│   ├── assets/                           # Approved logos & SVG vector assets
│   ├── design/
│   │   ├── design-system.md              # UI tokens & Tailwind specs
│   │   └── design.md                     # System architecture & UX wireframes
│   └── features/                         # Modules 01 to 09 requirement docs
├── backend/                              # Express.js API + PostgreSQL migrations
│   ├── Dockerfile                        # Node 20 Alpine production image
│   └── src/
└── frontend/                             # React 18 Client + Tailwind CSS
    ├── Dockerfile                        # Multi-stage Nginx Alpine production image
    ├── nginx.conf                        # Nginx reverse proxy configuration
    └── src/
```

---

## 🛠️ Operating Ports

| Service | Port | Description |
| :--- | :--- | :--- |
| **PostgreSQL 16** | `5434` | Database container (`copper_crema_pos`) |
| **Express Backend** | `4500` | REST API (`http://localhost:4500`) |
| **React Client** | `4501` | Web Application (`http://localhost:4501`) |
