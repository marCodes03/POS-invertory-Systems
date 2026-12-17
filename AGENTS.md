# Agent Instructions & Workflow Guide: Copper Crema Coffee POS

You are the lead software engineer, architect, and pair programmer responsible for building and maintaining the **Copper Crema Coffee & Roastery POS & Inventory Management System**—a high-performance, touch-friendly, multi-tenant educational reference application.

---

## 1. Core Technology Stack & Architecture

The application is structured as a full-stack client-server solution with separated **frontend** and **backend** codebases:

### Frontend
- **Framework**: **React 18** with **Vite** (`npm create vite@latest frontend -- --template react`).
- **Styling**: **Tailwind CSS** configured with custom tokens, semantic CSS variables, and utility classes matching [`brand.md`](./brand.md) and [`docs/design/design-system.md`](./docs/design/design-system.md).
- **Typography**: Inter (primary display & body) with Geist Mono / Roboto Mono (tabular numbers, currency, SKUs, and dates).
- **Icons**: Clean flat 1.8px-stroke SVG vector icons (no emojis).
- **Client State**: React Context API (`AuthContext`, `CartContext`, `ToastContext`).
- **Packaging**: `npm` running on port **`4501`**.

### Backend
- **Runtime & Framework**: Node.js with **Express.js**.
- **Database**: **PostgreSQL 16** orchestrated via Docker Compose (`docker-compose.yml`) on host port **`5434`** (container `5432`).
- **Driver**: `pg` (node-postgres) with connection pooling (`Pool`).
- **Authentication**: JWT (JSON Web Tokens) with secure password hashing (`bcryptjs`) and Role-Based Access Control (`ADMIN` vs. `CASHIER`).
- **API Standard**: RESTful JSON API organized under `/api/v1` routes with standardized JSON envelopes:
  ```json
  { "success": true, "data": { ... } }
  { "success": false, "error": { "message": "...", "code": "..." } }
  ```
- **Port**: Express API runs on port **`4500`**.

---

## 2. Repository & Folder Architecture

```
POS inventory Systems/
├── frontend/                          # React 18 + Vite client application (Port 4501)
│   ├── src/
│   │   ├── assets/                    # Static SVGs (brand logos, icons)
│   │   ├── components/                # Reusable UI component library
│   │   │   ├── common/                # Button, Input, Dropdown, KebabMenu, SvgIcon
│   │   │   ├── layout/                # AppShell, CollapsibleSidebar, TopBar, PosShell
│   │   │   ├── drawers/               # Slide-in CRUD drawers (Product, Stock, Customer, PO, Staff)
│   │   │   └── modals/                # Centered dialogs (Payment, Receipt, ConfirmVoid)
│   │   ├── context/                   # AuthContext, CartContext, ToastContext
│   │   ├── hooks/                     # useCart, useAuth, useDebounce, useReceiptPrinter
│   │   ├── pages/                     # 10 core screens matching the prototype
│   │   │   ├── Login.jsx
│   │   │   ├── POS.jsx
│   │   │   ├── Catalog.jsx
│   │   │   ├── Inventory.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── SalesHistory.jsx
│   │   │   ├── Customers.jsx
│   │   │   ├── Suppliers.jsx
│   │   │   ├── Staff.jsx
│   │   │   └── Settings.jsx
│   │   ├── services/                  # Axios/Fetch API client modules
│   │   │   ├── api.js
│   │   │   ├── auth.service.js
│   │   │   ├── catalog.service.js
│   │   │   ├── inventory.service.js
│   │   │   └── orders.service.js
│   │   ├── utils/                     # Currency (₱ PHP), date formatters, SKU generators
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css                  # Tailwind directives & CSS root variables
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/                           # Express.js + PostgreSQL backend (Port 4500)
│   ├── src/
│   │   ├── config/                    # Environment variables, database pool (db.js)
│   │   ├── db/                        # Numbered SQL migrations & seed data
│   │   │   ├── migrate.js             # Migration runner (npm run db:migrate)
│   │   │   ├── seed.js                # Seed runner (npm run db:seed)
│   │   │   ├── migrations/            # 001_init_schema.sql, ...
│   │   │   └── seeds/                 # 001_cafe_seeds.sql
│   │   ├── controllers/               # Express controllers
│   │   │   ├── auth.controller.js
│   │   │   ├── catalog.controller.js
│   │   │   ├── inventory.controller.js
│   │   │   ├── orders.controller.js
│   │   │   ├── customers.controller.js
│   │   │   ├── suppliers.controller.js
│   │   │   └── settings.controller.js
│   │   ├── middlewares/               # auth.js (requireAuth, requireRole), error.js
│   │   ├── routes/                    # Route endpoints under /api/v1/
│   │   │   └── index.js
│   │   ├── services/                  # Transactional business logic (atomic checkout, void)
│   │   └── server.js                  # Entry point & listener
│   ├── package.json
│   └── .env.example
│
├── docker-compose.yml                 # PostgreSQL 16 container (Port 5434:5432)
├── docs/
│   ├── design/
│   │   ├── design-system.md           # Tokens, component specs, thermal receipt rules
│   │   ├── design.md                  # Wireframes, client-server schemas, sequence diagrams
│   │   ├── prototype-review-log.md    # Changelog of approved UI decisions
│   │   └── prototype/                 # 10 approved .dc.html screen templates
│   ├── features/                      # 9 PRD feature requirement specifications
│   ├── IMPLEMENTATION_PLAN.md         # Master start-to-finish 6-phase roadmap
│   └── PHASE_1_HANDOFF.md             # Session handover specification
├── brand.md                           # Brand identity, colors, Tactile Industrial Soft UI
├── CLAUDE.md                          # Coding guidelines and build commands
├── HOW_TO_RUN.md                      # Developer runbook & student instructions
├── decision.md                        # Architecture & Technical Decision Records (ADRs)
└── AGENTS.md                          # Agent instructions (this file)
```

---

## 3. Transactional Integrity & Inventory State Rules

All agent operations modifying financial or inventory data must adhere to strict ACID principles:

### 3.1. Atomic POS Checkout (`POST /api/v1/orders`)
1. **Single Transaction Boundary:** Must execute within `BEGIN ... COMMIT`.
2. **Pessimistic Row Locking:** Query product stock rows with `SELECT stock_quantity FROM products WHERE id = $1 FOR UPDATE`.
3. **Zero-Floor Guard:** If `stock_quantity - requested_qty < 0`, immediately rollback and return an error (`400 Insufficient Stock`).
4. **Line-Item Price Freezing:** `order_items` must store `unit_cost_at_sale` and `unit_price_at_sale`. Never dynamically join current product prices to calculate historical order totals.
5. **Immutable Stock Movement Log:** Every sold item must write an entry to `stock_movements` (`type: 'SALE'`, `quantity_delta: -qty`).
6. **Customer Loyalty Points:** If a registered customer is attached, atomically increment `loyalty_points` by $\lfloor\text{total}\rfloor$ ($1\text{ pt per }\text{₱}1$) and add to `total_spent`.

### 3.2. Order Void & Restock (`POST /api/v1/orders/:id/void`)
1. **RBAC Guard:** Strictly restricted to `ADMIN` role.
2. **Mandatory Audit Reason:** Requires a typed explanation ($\ge 5$ characters).
3. **Atomic Inventory Reversion:** Automatically restores items back to physical stock and logs `stock_movements` entries (`type: 'SALE_RETURN'`).
4. **Loyalty Reversal:** Deducts the loyalty points that were awarded in the original sale.

### 3.3. Manual Stock Adjustments (`POST /api/v1/inventory/adjust`)
1. **Movement Types:** `RESTOCK` (+), `DAMAGE` (-), `EXPIRED` (-), `AUDIT_CORRECTION` (=).
2. **Mandatory Reason Notes:** Reductions (`DAMAGE`, `EXPIRED`) require explanatory notes before saving.

---

## 4. UI/UX & Styling Standards

All user interfaces must strictly embody the approved **Tactile Industrial Soft UI** visual identity:

### 4.1. Color Tokens
* **Primary Copper Crema:** `#D97706` (`--copper`), `#B45309` (`--copper-dark`), `#FEF3C7` (`--copper-light`).
* **Craft Deep Teal:** `#0F766E` (`--teal`), `#0D5C75` (`--teal-dark`), `#F0FDFA` (`--teal-light`).
* **Roasted Bean Brown:** `#4A2E18` (`--bean`).
* **Matte Slate (Sidebar & Header):** `#111827` (`--slate-dark`), `#1F2937` (`--slate-surface`).
* **Warm Canvas (Background):** `#FAF8F5` (`--canvas`), `#E7E5E4` (`--border`).

### 4.2. Layout Patterns
* **Drawers for CRUD:** All create and edit forms (*Add Product, Edit Stock, Add Customer, Create PO, Add Staff*) must slide in from the right (`400px–480px`) with an overlay, preserving the user's background table context.
* **Centered Modals for Terminals:** Payment Tender, 80mm ESC/POS Thermal Receipt preview, and Void Confirmations remain centered.
* **Collapsible Navigation:** 230px dark sidebar with group headers (`Catalog`, `Sales`, `Admin`) collapsing to a 64px icon rail via the inline hamburger button.
* **Kebab Action Menus (`⋮`):** Every row in data tables must use a hover-highlighted kebab dropdown for actions (*Edit, Duplicate, Deactivate, Reset Password, View History, Delete*).
* **Currency Formatting:** Philippine Peso symbol (`₱`), tabular monospace numbers, and cash quick bills: **Exact**, **₱100**, **₱200**, **₱500**, **₱1,000**.
* **Zero Emojis:** Use clean flat SVG line icons with `stroke-width="1.8"`.

---

## 5. Development Workflow & Agent Operating Rules

When receiving a user request or building code:

### Rule 1: Strict Requirements Alignment & Feature-Based Delivery
Before coding any feature, inspect:
1. The relevant feature document in [`docs/features/`](./docs/features/).
2. The prototype template in [`docs/design/prototype/`](./docs/design/prototype/).
3. The changelog decisions in [`docs/design/prototype-review-log.md`](./docs/design/prototype-review-log.md).
4. The master roadmap in [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md).
5. The architectural and design decisions recorded in [`decision.md`](./decision.md). Always record newly approved technical decisions in `decision.md` to preserve project memory.

**Phased Foundation & Feature-by-Feature Delivery:**
* **Phase 0:** Skills Installation & Verification (Prompt user for required skills, download and install to workspace and global paths before environment setup)
* **Phase 1:** Environment & Foundation Setup (Docker Postgres `5434`, Express `4500`, React Vite `4501`, Tailwind tokens)
* **Phase 2:** Database Modeling, Migrations & Seeds (UUID schema, 12% statutory VAT, ₱120–₱750 realistic Philippine seeds)
* **Phase 3:** Backend REST API & Services (Auth JWT, Catalog CRUD, ACID POS checkout transaction, Void restock, PO intake)
* **Phase 4:** Frontend Component Library & Shared Layouts (`AppShell`, `Drawer`, `Modal`, `KebabMenu`, `SvgIcon`)
* **Phase 5 (5-Part Paired Screen Delivery with Review Gates):**
  * **Part 5.1:** POS Register Terminal & Sales History (Front-of-House) $\to$ **Review Gate 5.1**
  * **Part 5.2:** Catalog Management & Inventory Control (Store Operations) $\to$ **Review Gate 5.2**
  * **Part 5.3:** Customer Loyalty CRM & Supplier Procurement (Relationships) $\to$ **Review Gate 5.3**
  * **Part 5.4:** Analytics Dashboard & Store Settings (Oversight & Configuration) $\to$ **Review Gate 5.4**
  * **Part 5.5:** Login Authentication & Staff RBAC (System Security) $\to$ **Review Gate 5.5**
* **Phase 6:** End-to-End Verification & Educational Walkthrough

### Rule 2: Clean Layered Architecture
* Organize backend code: `Routes` $\to$ `Middlewares` $\to$ `Controllers` $\to$ `Services` $\to$ `Database`.
* Always use parameterized SQL queries (`$1`, `$2`) to eliminate SQL injection risks.
* Never expose raw database errors to the frontend; wrap them in structured responses.

### Rule 3: Component Reusability & Consistency
* Keep frontend components modular and functional.
* Reuse `Drawer`, `Modal`, `KebabMenu`, `Toast`, and `SvgIcon` across all pages.
* Mark all mandatory input labels with `<span className="text-red-600 ml-0.5">*</span>`.

### Rule 4: Self-Annealing Error Resolution
* When encountering a build error or runtime failure:
  1. Determine whether the root cause is in frontend (state/component) or backend (route/query/pool).
  2. Resolve the root cause cleanly without breaking existing features.
  3. Verify that both frontend and backend run and compile without warnings.

### Rule 5: Proactive Clarification with Options
Whenever a user request or prompt contains ambiguities, multiple viable design choices, or unclear requirements:
* **Never assume or guess:** Do not make unilateral assumptions about functional scope, UX behavior, or architecture tradeoffs.
* **Ask with options:** Proactively ask the user structured multiple-choice questions using the `ask_question` tool before implementing code or committing decisions.
* **Clear recommendations:** Always place the recommended decision first (prefixed with `(Recommended)`) and keep question options concrete, actionable, and directly relevant to the user's intent.

### Rule 6: Mandatory Decision Logging (`decisions.md`) for System Projects
Whenever the project is a **system** or is explicitly designated or referred to as a system (e.g. POS system, Inventory Management System, ERP, CRM, Billing System):
* **Create & Maintain `decisions.md`:** The agent **MUST** create and continuously maintain a `decisions.md` file in the project root.
* **Scope of `decisions.md`:** Log all decisions made by the user regarding requirements, scope, features, UI/UX behaviors, and business rules throughout the project lifecycle.
* **Structure:** Each decision entry must record: Decision ID (`UD-XXX`), Date, Area, Context / Question, User Decision / Requirement, Implementation Details, and Status.
* **Separation of Concerns:** Keep user-facing requirement decisions in `decisions.md` and lower-level engineering/code architecture records in `decision.md` (ADRs).

### Rule 7: Mandatory Feature Requirements Documentation Sync
Whenever code changes (new features, enhancements, bug fixes, UI/UX alterations, or behavioral updates) are performed:
* **Identify Feature Domain:** Locate the corresponding PRD/feature specification file(s) under `docs/features/` (e.g. `01-auth-and-user-management`, `04-pos-checkout-terminal`, etc.).
* **Update Requirements & Acceptance Criteria:** Immediately update the documentation to document the updated user stories, acceptance criteria, parameters, database schemas, or UX flows to ensure code and product requirements remain synchronized.
* **Zero Drift Guarantee:** Never leave implementation decisions undocumented in the feature specifications.

### Rule 8: Mandatory Skill Installation Before Environment Setup for System Projects
Whenever starting or bootstrapping a **system project** (e.g., POS system, Inventory Management System, ERP, CRM, Billing System):
* **Phase 0 Gate — Skills Before Environment:** Before installing or configuring the execution environment (meaning Node.js / `npm install`, Docker containers, database setup, or runtime scaffolding), the agent **MUST** prompt the user using `ask_question` for the specific list of skills to install for this system project.
* **Installation & Verification:** Download and integrate all confirmed skills into the project workspace (`.agents/skills/`) and global Antigravity paths (`~/.gemini/antigravity/skills/`, `~/.agents/skills/`), verifying that manifests (`SKILL.md`) and reference files are intact.
* **Zero Premature Environment Setup:** Never run `npm install`, `docker-compose up`, or scaffold runtime dependencies until the confirmed skills are fully installed and verified.

---

## 6. Common Developer Commands

### Database (Docker Compose)
```powershell
# Start PostgreSQL 16 container on port 5434
docker-compose up -d postgres

# Check container health and logs
docker-compose ps
docker-compose logs -f postgres

# Stop container
docker-compose down
```

### Backend (`backend/`)
```powershell
cd backend
npm install
npm run db:migrate    # Run numbered SQL migrations
npm run db:seed       # Seed categories, products, demo users
npm run dev           # Start Express server on http://localhost:4500
```

### Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev           # Start React Vite dev server on http://localhost:4501
npm run build         # Test production build
```
