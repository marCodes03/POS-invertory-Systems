# How to Run — Copper Crema Coffee POS & Inventory

This guide provides step-by-step instructions for running the **Copper Crema Coffee POS & Inventory System** using Docker (recommended) or in local native development mode.

---

## Standard Development Ports
| Service | Environment | Host Port | Internal Port | URL / Connection |
| :--- | :--- | :--- | :--- | :--- |
| **PostgreSQL 16** | Docker Container | `5434` | `5432` | `postgresql://copper_crema:copper_crema_dev_password@localhost:5434/copper_crema_pos` |
| **Backend API** | Node/Express / Docker | `4500` | `4500` | `http://localhost:4500` |
| **Frontend Web** | React (Vite) / Nginx | `4501` | `80` (Docker) | `http://localhost:4501` |

*(Port `5434` is deliberately chosen to avoid collisions with default local PostgreSQL instances on `5432` or `5433`).*

---

## 🐳 Option A: Full Docker Stack (Recommended)

Run all 3 layers (Database + Backend API + Frontend Client) in isolated Docker containers with a single command.

### 1. Build and Start the Entire System
From the root repository directory:
```powershell
docker compose up -d --build
```

### 2. Run Database Migrations and Café Seeds
Run migrations and realistic Philippine café seeds directly inside the backend container:
```powershell
# Run database schema migrations
docker compose exec backend npm run db:migrate

# Seed Philippine café menu, categories, staff, and initial stock
docker compose exec backend npm run db:seed
```

### 3. Verify Container Status
Check that all three containers are healthy and running:
```powershell
docker compose ps
```
You should see:
- `copper-crema-postgres` (PostgreSQL 16 on port `5434:5432`)
- `copper-crema-backend` (Node 20 Express on port `4500:4500`)
- `copper-crema-web` (Nginx + React 18 on port `4501:80`)

### 4. Open the Web Application
- **Frontend App:** Open your browser to [http://localhost:4501](http://localhost:4501)
- **Backend API Health Check:** [http://localhost:4500/api/health](http://localhost:4500/api/health)

### Useful Docker Management Commands:
```powershell
# Follow live logs for all services
docker compose logs -f

# Follow logs for backend only
docker compose logs -f backend

# Follow logs for frontend only
docker compose logs -f frontend

# Follow logs for database only
docker compose logs -f postgres

# Stop all containers (retains database data)
docker compose down

# Stop all containers and wipe database volume (clean reset)
docker compose down -v
```

---

## 💻 Option B: Local Native Development (Without Full Docker)

If you are developing frontend or backend code with native hot-reloading:

### Step 1: Start PostgreSQL via Docker
Run only the PostgreSQL database container:
```powershell
docker compose up -d postgres
```
*Verify it is running:*
```powershell
docker compose ps
```

### Step 2: Set Up & Run the Backend API
In a terminal:
```powershell
cd backend
npm install
# Copy environment configuration (if .env doesn't exist)
cp .env.example .env
# Run database migrations and seeds
npm run db:migrate
npm run db:seed
# Start the development server with watch mode
npm run dev
```
*Backend API will be live at: `http://localhost:4500`.*  
*Health Check: `http://localhost:4500/api/health`.*

### Step 3: Set Up & Run the Frontend Client
In a separate terminal:
```powershell
cd frontend
npm install
# Start the React Vite dev server
npm run dev
```
*Frontend will be live at: `http://localhost:4501`.*

---

## 🔑 Seed Accounts & Default Logins

| Role | Email Address | Default Password | Initial Landing Screen |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@coppercrema.com` | `Admin123!` | `/dashboard` (Full Analytics & Management) |
| **Barista / Cashier** | `barista@coppercrema.com` | `Barista123!` | `/pos` (Checkout Register & Sales) |

---

## 🛠️ Troubleshooting

### Port 5434, 4500, or 4501 already in use?
Check what process is holding the port:
```powershell
# Windows PowerShell
Get-NetTCPConnection -LocalPort 4500, 4501, 5434 -ErrorAction SilentlyContinue
```
You can update `POSTGRES_PORT`, `API_PORT`, or `WEB_PORT` in `.env` or `docker-compose.yml`.

### Rebuilding Docker images after code changes:
```powershell
docker compose up -d --build
```

### Database connection refused?
Ensure the PostgreSQL container is fully healthy before starting the backend:
```powershell
docker compose logs postgres
```
Wait until you see *"database system is ready to accept connections"*.

---

## 🎓 Educational Feature Walkthrough & Demonstration Guide

This system is built as an educational reference architecture implementing **ACID transaction guarantees**, **12% statutory Philippine VAT**, and **Tactile Industrial Soft UI**. Walk through the following seven test scenarios to explore the full feature set:

### Scenario 1: High-Velocity POS Checkout & 80mm ESC/POS Receipt
1. Open [http://localhost:4501](http://localhost:4501) and sign in as Cashier (`barista@coppercrema.com` / `Barista123!`) or click **Cashier Login →**.
2. Filter the category ribbon (e.g., *Hot Espresso & Brews*) and click **Spanish Latte 12oz** and **Almond Croissant**.
3. Attach customer **Sofia Reyes** (`0917-123-4567`) to earn loyalty points.
4. Apply an optional discount slider (e.g. 5% PWD / Senior).
5. Click **Tender Payment (₱)**.
6. Click the quick cash bill **₱500**; notice real-time change calculation.
7. Click **Confirm & Print Receipt** to view the 80mm ESC/POS thermal receipt modal and test browser print styling (`@media print`).

### Scenario 2: ACID Inventory Protection & Zero-Floor Guard
1. Notice products display real-time on-hand stock and reorder warnings.
2. In the cart dock, increment quantity beyond available stock.
3. The system enforces zero-floor protection: checkouts that exceed current stock are rolled back atomically with `400 Insufficient Stock`.

### Scenario 3: Supervisor Order Void & Automatic Restock
1. Navigate to **Sales History** in the sidebar.
2. Click on the latest order row to slide open the **Order Details Drawer** showing frozen historical unit costs.
3. Click **Void Order**.
4. The system requires an Administrator password and an audit reason note ($\ge 5$ characters).
5. Confirm the void: the order status transitions to `CANCELLED`, sold quantities are automatically restored to physical inventory (`SALE_RETURN`), and customer loyalty points are reversed.

### Scenario 4: Store Operations — Products, Margins & Stock Adjustments
1. Sign in as Admin (`admin@coppercrema.com` / `Admin123!`).
2. Navigate to **Products & Categories**.
3. Click **Add Product** to open the slide-in drawer. Enter selling price lower than cost price to see the live **Margin Loss Warning Alert**.
4. Navigate to **Inventory** to view low-stock warning badges.
5. Click **Adjust Stock** on any item and select `DAMAGE` or `EXPIRED`; notice the mandatory reason notes requirement before saving to the immutable ledger.

### Scenario 5: Supplier Procurement & Purchase Order Intake
1. Navigate to **Suppliers & POs**.
2. Click **Create Purchase Order** to open the multi-line PO drawer.
3. Select supplier **Mt. Apo Single-Origin Estates**, add coffee beans and packaging, and submit.
4. On the PO row, click **Receive Shipment**.
5. Once confirmed, physical inventory balances increase automatically and a `PURCHASE_RECEIVE` entry is logged.

### Scenario 6: Executive Analytics Dashboard & Store Settings
1. Navigate to **Dashboard** to see live KPIs (*Today's Revenue in ₱, Orders Placed, Low Stock Alerts, Active Products*).
2. Inspect the 7-Day Revenue Trend bar chart and Top 5 Best Sellers leaderboard.
3. Navigate to **Store Settings** to adjust the 12% statutory VAT rate or customize receipt header/footer lines.
4. View the live side-by-side 80mm ESC/POS thermal preview update in real-time.

### Scenario 7: Staff Management & Role-Based Access Control (RBAC)
1. Navigate to **Staff & Access Control**.
2. Click **Add Staff Member** to invite a new cashier or administrator.
3. Use the row action menu (`⋮`) to **Reset Password** or **Deactivate Account**.
4. Sign out and sign in with a Cashier account: observe that Admin screens (Catalog edits, Inventory adjustments, Staff, Settings, and Order Voids) are strictly blocked with RBAC guards.
