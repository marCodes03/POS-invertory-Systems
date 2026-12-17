# CLAUDE.md — Operating Guide for Copper Crema Coffee POS

This file is the technical operating guide for building and maintaining the **Copper Crema Coffee POS & Inventory Management System**. It specifies architectural conventions, database patterns, and component rules so that any AI assistant or developer writes clean, consistent, and educational code.

---

## 0. Current State

The complete specification, database schemas, UX wireframes, brand identity, and design system have been planned and approved:

| Directory | Content / Purpose |
| :--- | :--- |
| **`brand.md`** | Brand identity, story, color tokens, and logo guidelines. |
| **`docs/design/design-system.md`** | UI tokens, component specs, Tailwind classes, print styles. |
| **`docs/design/design.md`** | System architecture, screen wireframes, ACID transaction sequence diagrams. |
| **`docs/assets/`** | Visual brand assets (`copper_crema_logo.jpg`, `copper-crema-logo.svg`, `copper-crema-icon.svg`, `copper-crema-badge.svg`). |
| **`docs/features/01` to `09`** | Comprehensive module specifications with user stories and acceptance criteria. |
| **`docker-compose.yml`** | PostgreSQL 16 container on port `5434`, backend API on `4500`, frontend on `4501`. |

---

## 1. Technology Stack & Conventions

### 1.1 Stack
- **Frontend:** React 18 (Vite, TypeScript, Tailwind CSS, Lucide React icons, Zustand state).
- **Backend API:** Node.js (Express.js, TypeScript, `pg` Pool for PostgreSQL, `zod` for request validation, `bcrypt` for password hashing, `jsonwebtoken` for auth).
- **Database:** PostgreSQL 16.
- **Ports:** PostgreSQL `5434`, Backend API `4500`, Frontend Client `4501`.

### 1.2 Database & Migration Conventions (Crucial)
1. **Primary Keys:**
   - **Entity and Transactional Tables** (`users`, `products`, `categories`, `inventory`, `orders`, `order_items`, `customers`, `suppliers`, `purchase_orders`) MUST use **UUID** primary keys:
     ```sql
     id UUID PRIMARY KEY DEFAULT gen_random_uuid()
     ```
   - **Reference Tables** (`genders`, `roles`, `movement_types`, `payment_methods`, `order_statuses`, `purchase_order_statuses`) MUST use **natural string codes** as their primary keys:
     ```sql
     code VARCHAR(30) PRIMARY KEY
     ```
     Foreign keys referencing these tables must reference `code` directly (e.g., `role_code VARCHAR(50) REFERENCES roles(code)`).
2. **Migrations:** Managed by numbered SQL files in `backend/src/db/migrations/` (e.g., `001_initial_schema.sql`, `002_seed_defaults.sql`).
   - Never edit an applied migration file; always create a new numbered migration.
3. **Historical Price Snapshotting:**
   - In `order_items`, always store `unit_cost_at_sale` and `unit_price_at_sale`. Never rely on a live join to `products.selling_price` for historical reporting, as product prices change over time.
4. **ACID Transactions for Stock Operations:**
   - **POS Checkout (`/api/orders`):** Must run inside a `BEGIN ... COMMIT` block. Row-lock current stock with `FOR UPDATE`, decrement `inventory.quantity_on_hand`, insert `order_items`, and log audit rows in `stock_movements` with `movement_type_code = 'SALE'`. Roll back immediately if stock is insufficient.
   - **Order Void (`/api/orders/:id/void`):** Only Admins can void. Must set `order_status_code = 'CANCELLED'`, increment `inventory.quantity_on_hand` back by the returned amounts, and log `stock_movements` with `movement_type_code = 'SALE_RETURN'`.
   - **PO Receiving (`/api/purchase-orders/:id/receive`):** Sets `purchase_order_statuses = 'RECEIVED'`, increments `inventory.quantity_on_hand`, updates `products.cost_price`, and logs `stock_movements` with `movement_type_code = 'RESTOCK'`.
5. **No Negative Inventory Rule:** Physical inventory cannot drop below zero.

---

## 2. Authentication & Security Rules
- **Login Identifier:** Authentication is strictly **Email + Password** (not username).
- **Password Visibility:** Password inputs must include an interactive eye-icon toggle.
- **Passwords:** Minimum 8 characters, letters and numbers. Passwords must be hashed with `bcrypt` (salt rounds $\ge 10$). Plaintext passwords must never touch the database or logs.
- **RBAC (Role-Based Access Control):**
  - `ADMIN`: Full access to Dashboard, Inventory, Products, Categories, Suppliers, Staff, and Reports.
  - `CASHIER`: Restricted to POS Checkout (`/pos`), Sales History (`/sales`), and My Profile (`/profile`). Route guards must intercept cashier attempts to access admin URLs and return friendly permission warnings.
- **Humanized Messages:** Validation and error messages must be friendly and humanized (as defined in `brand.md` section 6).
- **Proactive Clarification with Options:** Whenever a user request or prompt contains ambiguities, multiple viable design choices, or unclear requirements, never assume or guess. Proactively ask the user structured multiple-choice questions with options (recommended option first) using the `ask_question` tool before implementing.
- **Mandatory Decision Logging (`decisions.md`) for System Projects:** Whenever the project is a system or is explicitly referred to as a system, the assistant MUST create and continuously maintain a `decisions.md` file in the project root. This file logs all decisions made by the user regarding requirements, scope, features, and UI/UX behaviors so there is an immutable record across the project lifecycle. Architectural and internal engineering decisions remain in `decision.md`.

---

## 3. Directory Layout Blueprint

```
POS invertory Systems/
├── brand.md                              # Brand identity & design tokens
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
│   └── features/
│       ├── 01-auth-and-user-management/
│       ├── 02-category-and-product-catalog/
│       ├── 03-inventory-control-and-stock-adjustments/
│       ├── 04-pos-checkout-terminal/
│       ├── 05-sales-history-and-order-details/
│       ├── 06-dashboard-and-quick-reports/
│       ├── 07-receipt-generation-and-printing/
│       ├── 08-customer-management/
│       └── 09-supplier-and-procurement/
├── backend/                              # Express.js REST API
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── config/                       # DB connection pool, env vars
│       ├── db/
│       │   ├── migrate.ts                # Migration runner
│       │   └── migrations/               # Numbered SQL migration files
│       ├── middleware/                   # Auth token, role guard, error handler
│       ├── routes/                       # Express route controllers
│       ├── services/                     # Business logic & ACID transactions
│       └── server.ts                     # Express app setup
└── frontend/                             # React 18 Client
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── assets/                       # Local icons and SVGs
        ├── components/                   # Buttons, modals, product cards, nav
        ├── context/ or stores/           # Zustand stores (cart, auth)
        ├── pages/                        # POS, Dashboard, Inventory, etc.
        ├── services/                     # Axios/Fetch API client
        └── styles/                       # Tailwind styles & theme tokens
```

---

## 4. Key Development Commands

### Database
```powershell
# Start local PostgreSQL in Docker
docker-compose up -d postgres

# Stop database
docker-compose stop postgres
```

### Backend (from `backend/` directory)
```powershell
npm install              # Install dependencies
npm run db:migrate       # Apply numbered migrations & seeds
npm run dev              # Run API with hot reload (port 4500)
npm run build            # Compile TypeScript to dist/
npm start                # Run compiled production server
```

### Frontend (from `frontend/` directory)
```powershell
npm install              # Install dependencies
npm run dev              # Start Vite dev server (port 4501)
npm run build            # Typecheck and build production bundle
npm run preview          # Preview production build locally
```

---

## 5. Mandatory Agent Operating Rules

1. **Rule 1 (Proactive Clarification with Options):** When requests contain ambiguity, always prompt the user with structured choices via `ask_question` with recommended option first.
2. **Rule 2 (Architectural & Design Alignment):** Adhere to Tactile Industrial Soft UI (`brand.md`, `design-system.md`) and log ADRs in `decision.md`.
3. **Rule 3 (Mandatory `decisions.md` Logging):** Continuously maintain `decisions.md` in the project root to record user decisions (`UD-XXX`).
4. **Rule 4 (Feature Requirements Documentation Sync):** Update PRDs in `docs/features/` whenever code changes are made (zero drift).
5. **Rule 5 (Mandatory Skill Installation Before Environment Setup):** For all system projects, **Phase 0** requires prompting the user for necessary agent skills and installing them (both workspace and global) before installing environment dependencies (Node/npm, Docker, Postgres).

