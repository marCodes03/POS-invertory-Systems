# Copper Crema Coffee — Phase 1 Implementation Handover

## 1. Project Context & Status
* **Application:** Copper Crema Coffee & Roastery POS & Inventory Management System.
* **Target Audience:** Educational reference application demonstrating clean client-server architecture, relational database modeling, and POS operations.
* **Approved Visual Identity:** **Tactile Industrial Soft UI** with Philippine Peso (`₱`) localization, slide-in CRUD drawers, flat SVG line icons (no emojis), and collapsible dark slate navigation.
* **Approved Prototype:** Reviewed and accepted in [`docs/design/prototype/`](./docs/design/prototype/) and logged in [`docs/design/prototype-review-log.md`](./docs/design/prototype-review-log.md).

---

## 2. Master Specification & Asset Registry

All foundation documents are finalized and committed in the repository:
1. **Master End-to-End Implementation Plan:** [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md)
2. **Brand Identity & UI Style:** [`brand.md`](./brand.md)
3. **Design System & Component Specs:** [`docs/design/design-system.md`](./docs/design/design-system.md)
4. **Architecture, DB Schemas & Sequence Flows:** [`docs/design/design.md`](./docs/design/design.md)
5. **Prototype Screen Templates:**
   * [`Main.dc.html`](./docs/design/prototype/Main.dc.html) (Login, Forgot Password OTP)
   * [`Dashboard.dc.html`](./docs/design/prototype/Dashboard.dc.html) (Collapsible sidebar, KPIs, 7-day bar chart, Leaderboard)
   * [`Catalog.dc.html`](./docs/design/prototype/Catalog.dc.html) (Menu catalog, drag-drop image dropzone, margin warning, kebab menus)
   * [`Inventory.dc.html`](./docs/design/prototype/Inventory.dc.html) (Stock levels, "Edit Stock" drawer, audit movement log)
   * [`POS.dc.html`](./docs/design/prototype/POS.dc.html) (Register terminal, cart dock, discount slider, ₱ quick bills, 80mm receipt)
   * [`SalesHistory.dc.html`](./docs/design/prototype/SalesHistory.dc.html) (Past orders, inspection drawer, supervisor void)
   * [`Customers.dc.html`](./docs/design/prototype/Customers.dc.html) (Customer loyalty directory, Add Customer drawer)
   * [`Suppliers.dc.html`](./docs/design/prototype/Suppliers.dc.html) (PO tracking, Receive shipment drawer)
   * [`Staff.dc.html`](./docs/design/prototype/Staff.dc.html) (User management & RBAC)
   * [`Settings.dc.html`](./docs/design/prototype/Settings.dc.html) (Store profile, receipt header/footer, VAT rate)
5. **Detailed Feature Modules (Acceptance Criteria):**
   * [`01-auth-and-user-management`](./docs/features/01-auth-and-user-management/auth-and-user-management.md)
   * [`02-category-and-product-catalog`](./docs/features/02-category-and-product-catalog/category-and-product-catalog.md)
   * [`03-inventory-control-and-stock-adjustments`](./docs/features/03-inventory-control-and-stock-adjustments/inventory-control-and-stock-adjustments.md)
   * [`04-pos-checkout-terminal`](./docs/features/04-pos-checkout-terminal/pos-checkout-terminal.md)
   * [`05-sales-history-and-order-details`](./docs/features/05-sales-history-and-order-details/sales-history-and-order-details.md)
   * [`06-dashboard-and-quick-reports`](./docs/features/06-dashboard-and-quick-reports/dashboard-and-quick-reports.md)
   * [`07-receipt-generation-and-printing`](./docs/features/07-receipt-generation-and-printing/receipt-generation-and-printing.md)
   * [`08-customer-management`](./docs/features/08-customer-management/customer-management.md)
   * [`09-supplier-and-procurement`](./docs/features/09-supplier-and-procurement/supplier-and-procurement.md)
6. **Brand Vector & Raster Assets:** Located in [`docs/assets/`](./docs/assets/) (`copper-crema-logo.svg`, `copper-crema-icon.svg`, `copper-crema-badge.svg`).

---

## 3. Scope for Starting the Build: Phase 1 (Environment & Foundation Setup)

### Master Roadmap Overview
* **Phase 1: Environment & Foundation Setup** (Docker Postgres `5434`, Express `4500`, React Vite `4501`, Tailwind tokens)
* **Phase 2: Database Modeling, Migrations & Seeds** (UUID tables, reference tables, 12% statutory VAT, ₱120–₱750 café menu seeds)
* **Phase 3: Backend REST API & Services** (Auth JWT, Catalog CRUD, ACID POS checkout transaction, Void restock, PO intake)
* **Phase 4: Frontend Reusable Component Library** (`AppShell`, `Drawer`, `Modal`, `KebabMenu`, `ToastProvider`, `SvgIcon`)
* **Phase 5: 5-Part Paired Screen Delivery (2 Features Per Part)**:
  * **Part 5.1:** POS Register Terminal & Sales History (Front-of-House) $\to$ **Review Gate 5.1**
  * **Part 5.2:** Catalog Management & Inventory Control (Store Operations) $\to$ **Review Gate 5.2**
  * **Part 5.3:** Customer Loyalty CRM & Supplier Procurement (Relationships) $\to$ **Review Gate 5.3**
  * **Part 5.4:** Analytics Dashboard & Store Settings (Oversight & Configuration) $\to$ **Review Gate 5.4**
  * **Part 5.5:** Login Authentication & Staff RBAC (System Security) $\to$ **Review Gate 5.5**
* **Phase 6: End-to-End Verification & Educational Walkthrough**

---

### Phase 1 Immediate Action Items
1. **Database Service:**
   * Verify PostgreSQL 16 container runs on port `5434:5432` via `docker-compose.yml`.
   * Test direct connectivity using node-postgres (`pg`).
2. **Backend Scaffolding (`backend/`):**
   * Express.js on port `4500`, connection pool in `src/config/db.js`, health check `GET /api/health`.
3. **Frontend Scaffolding (`frontend/`):**
   * React 18 + Vite on port `4501`, Tailwind CSS with Copper Crema design tokens, Inter & Geist Mono fonts, AppShell skeleton.
4. **Verification Step:**
   * Both dev servers start cleanly and frontend reaches backend health endpoint.
