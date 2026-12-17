# Module 6: Dashboard & Quick Reports (Analytics)

## 1. Module Overview
This module gives store owners and administrators a high-level operational overview of store performance. It aggregates transactional, menu, and inventory data into real-time KPI metric cards, dynamic timeframe sales revenue trend charts, best-selling product rankings, and category sales volume distributions.

---

## 2. Analytical Architecture & Data Flow

```mermaid
flowchart TD
    subgraph DataSources["Transactional Database"]
        OrdersTable[(orders)]
        OrderItemsTable[(order_items)]
        ProductsTable[(products)]
        CategoriesTable[(categories)]
    end

    subgraph AnalyticsEngine["Analytics & Aggregation Service"]
        KPICalc[Compute Timeframe KPIs: Sales, Orders, Avg Ticket, Low Stock]
        TrendCalc[Aggregate Dynamic Timeframe Trend: Today 2h, 7D, Month]
        TopProducts[Compute Top 5 Best Sellers]
        CatBreakdown[Aggregate Category Sales Share & Revenue Contribution]
    end

    subgraph FrontendDashboard["Admin Dashboard View"]
        Cards[KPI Metric Summary Cards & Average Ticket]
        RevenueChart[Interactive Sales Revenue Bar Chart]
        Leaderboard[Top 5 Best-Selling Items Leaderboard]
        CategoryShare[Category Sales Distribution Cards & Progress Bars]
        Shortcuts[Operational Shortcuts Bar]
    end

    OrdersTable --> KPICalc
    OrdersTable --> TrendCalc
    OrderItemsTable --> TopProducts
    OrderItemsTable --> CatBreakdown
    CategoriesTable --> CatBreakdown
    ProductsTable --> KPICalc

    KPICalc --> Cards
    TrendCalc --> RevenueChart
    TopProducts --> Leaderboard
    CatBreakdown --> CategoryShare
```

---

## 3. Features & Capabilities Breakdown

1. **Executive KPI Cards:** Real-time summary tiles:
   - **Sales Revenue:** Sum of completed order totals for the selected timeframe (formatted as `₱ PHP`).
   - **Total Orders & Average Ticket:** Count of completed tickets and average spending per ticket ($\text{Revenue} / \text{Orders}$).
   - **Low Stock Alerts:** Total active catalog items at or below reorder threshold (clickable link redirecting to `/inventory`).
   - **Active Product Catalog Size:** Total active menu items across all categories.
2. **Interactive Timeframe Switcher (`Today`, `Last 7 Days`, `This Month`):**
   - **Today:** Renders intraday 2-hour pacing intervals (8 AM to 8 PM) using PostgreSQL `generate_series`.
   - **Last 7 Days:** Daily revenue and order count bars across the past week.
   - **This Month:** 4-day rolling intervals across the active monthly period.
3. **Top 5 Best-Selling Products Leaderboard:** Ranked leaderboard showing the highest-selling items by units sold and gross revenue contribution within the window (with all-time fallback).
4. **Category Sales Share Distribution:** Visual breakdown displaying revenue contribution, fulfilled units, and percentage share across all active product categories.
5. **Operational Shortcuts Navigation:** Quick launch actions linking directly to Sales History, Catalog Management, Inventory Stock, Procurement POs, and Launch POS.

---

## 4. User Stories & Acceptance Criteria

### `US-DASH-01`: Executive KPI Metric Cards
- **User Story:**  
  *As an administrator, I want to see key performance indicators upon logging in, so that I can instantly evaluate store performance and inventory health.*

- **Acceptance Criteria (`US-DASH-01`):**
  - **AC-01.1:** Navigating to `/dashboard` renders 4 KPI cards: Period Revenue, Period Orders & Average Ticket, Low Stock Alerts, and Active Products.
  - **AC-01.2:** Revenue and ticket averages format in Philippine Peso (`₱`).
  - **AC-01.3:** Clicking the "Low Stock Alerts" card navigates directly to the inventory screen.

---

### `US-DASH-02`: Dynamic Sales Revenue Trend Chart
- **User Story:**  
  *As an administrator, I want to toggle between Today, Last 7 Days, and This Month, so that I can inspect sales pacing over short and medium horizons.*

- **Acceptance Criteria (`US-DASH-02`):**
  - **AC-02.1:** The bar chart updates dynamically based on the chosen timeframe pill.
  - **AC-02.2:** Hovering over any bar displays a tooltip showing exact date/window, revenue in PHP, and completed order count.

---

### `US-DASH-03`: Top 5 Best-Selling Products Leaderboard
- **User Story:**  
  *As an administrator, I want to see our top 5 best-selling items, so that I know which menu items are in highest demand.*

- **Acceptance Criteria (`US-DASH-03`):**
  - **AC-03.1:** Leaderboard card displays the top 5 products ranked by units sold.
  - **AC-03.2:** Each entry displays Rank (#1 to #5), Product Name, Category Name, Units Sold, and Total Sales.

---

### `US-DASH-04`: Category Sales Distribution
- **User Story:**  
  *As an administrator, I want to see sales contribution broken down by category, so that I know which product lines drive the majority of revenue.*

- **Acceptance Criteria (`US-DASH-04`):**
  - **AC-04.1:** Renders category cards displaying category name, accent color badge, percentage share, total revenue, units fulfilled, and a visual progress bar.
