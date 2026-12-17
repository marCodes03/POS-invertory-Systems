# Project Architectural & Design Decisions Log: Copper Crema Coffee POS

This document maintains an immutable audit trail of architectural, technical, and engineering decisions made for the **Copper Crema Coffee & Roastery POS & Inventory Management System**. All agents and engineers working on this project must consult and respect these decisions.

---

## Decision Records Index

| ID | Title | Date | Status | Area |
|---|---|---|---|---|
| **ADR-001** | Layered Backend Architecture (`Services` & `Repositories`) | 2026-11-07 | Accepted | Backend Architecture |
| **ADR-002** | Concurrency-Safe Order & PO Number Sequencing | 2026-11-07 | Accepted | Database & Concurrency |
| **ADR-003** | Standardized Paginated Envelopes & Date Range Query Filters | 2026-11-07 | Accepted | API Contracts |
| **ADR-004** | Rate Limiting & Auth Defense on Sensitive Routes | 2026-11-07 | Accepted | Security & Auth |
| **ADR-005** | Phased Execution Strategy for Backend Refactoring | 2026-11-07 | Accepted | Project Execution |
| **ADR-006** | Dual-Prop Contract Resolution for Modal & Drawer Footers (`footer` / `actions`) | 2026-11-07 | Accepted | Frontend Architecture |
| **ADR-007** | Zero-Dependency Flat SVG Vector Icon System (`SvgIcon.jsx`) | 2026-11-07 | Accepted | Design System & UI |
| **ADR-008** | Polymorphic Toast Notification Engine & Lifecycle Architecture | 2026-11-07 | Accepted | Frontend State |
| **ADR-009** | Selective Code-Splitting & Backoffice Lazy-Loading (`bundle-dynamic-imports`) | 2026-11-07 | Accepted | Frontend Performance |
| **ADR-010** | Philippine BIR VAT-Inclusive Retail Pricing Standardization | 2026-11-07 | Accepted | Financial & Business Logic |
| **ADR-011** | 80mm ESC/POS Thermal Receipt Print Isolation via `@media print` | 2026-11-07 | Accepted | POS Hardware Integration |
| **ADR-012** | Touchscreen Counter Ergonomics & Web Accessibility Standards | 2026-11-07 | Accepted | A11y & Usability |
| **ADR-013** | Direct Flex Child Button Alignment & Tactile Roasted Coffee Bean Vector | 2026-11-07 | Accepted | Design System & Components |

---

## Detailed Architectural Decision Records (ADRs)

### ADR-001: Separation of Business Logic into Dedicated Services Layer
* **Status**: Accepted (2026-11-07)
* **Context**: Controllers currently contain both raw SQL transaction execution and business calculations, violating AGENTS.md Rule 2 and creating 500+ line divergent controllers.
* **Decision**: Adopt a full layered architecture. Decouple controllers from business logic and database transaction orchestration by introducing `backend/src/services/` (`order.service.js`, `inventory.service.js`, `procurement.service.js`, `auth.service.js`, `customer.service.js`).
* **Consequences**:
  * Controllers become thin HTTP routers responsible strictly for parameter extraction, status codes, and JSON serialization.
  * Transaction boundaries (`BEGIN ... COMMIT / ROLLBACK`), pessimistic locks, inventory state transitions, loyalty calculations, and stock movement logs are encapsulated in testable, reusable service functions.

### ADR-002: Concurrency-Safe Sequential Identifier Generation
* **Status**: Accepted (2026-11-07)
* **Context**: Current order and PO numbers are generated using `SELECT ... ORDER BY ... LIMIT 1` string parsing, which produces race conditions and duplicate key errors (`23505`) under simultaneous checkout requests from multiple terminals.
* **Decision**: Implement atomic PostgreSQL sequence generators or sequence-tracking counters (`nextval`) to generate strictly monotonic sequential counter numbers (e.g., `ORD-YYYYMMDD-XXXX` and `PO-YYYY-XXXX`).
* **Consequences**:
  * Concurrent checkouts and PO creations will never collide or throw duplicate key errors.
  * Number generation executes in microsecond time without table-level serialization locks.

### ADR-003: Standardized Paginated Envelopes & Date Filtering
* **Status**: Accepted (2026-11-07)
* **Context**: Data tables (orders, customers, inventory, purchase orders) accept limit and offset but return flat arrays without pagination metadata, preventing pagination UIs from displaying page counts. Orders also lacked `start_date` and `end_date` filters for shift reconciliations.
* **Decision**: Adopt a top-level backward-compatible envelope:
  ```json
  {
    "success": true,
    "data": [ ... ],
    "pagination": {
      "total": 142,
      "page": 1,
      "limit": 50,
      "totalPages": 3,
      "hasMore": true
    }
  }
  ```
  Additionally, add `start_date` and `end_date` ISO/date filters to order and movement queries.
* **Consequences**:
  * 100% backward-compatible with frontend components reading `response.data.data`.
  * Enables dynamic table pagination, jump-to-page, and precise daily Z-Reading/X-Reading reports.

### ADR-004: Rate Limiting & Security Hardening
* **Status**: Accepted (2026-11-07)
* **Context**: `/api/v1/auth/login` did not restrict failed attempts, exposing cashier/manager accounts to credential stuffing. `JWT_SECRET` had insecure fallback defaults without environment verification.
* **Decision**: 
  1. Add `express-rate-limit` middleware specifically targeting `/api/v1/auth/login` (5 attempts per 15-minute sliding window per IP), returning HTTP 429 formatted with the standard API error envelope.
  2. Implement an environment configuration validator at server boot (`server.js`) that terminates or warns loudly if production mode is set without a cryptographic `JWT_SECRET`.
* **Consequences**:
  * Prevents brute-force authentication attacks.
  * Guards against running production instances with default hardcoded dev credentials.

### ADR-005: Phased Execution Strategy for Backend Refactoring
* **Status**: Accepted (2026-11-07)
* **Context**: Executing all refactors at once risks breaking running services or complicating debugging.
* **Decision**: Execute backend refactoring in four distinct, verifiable phases:
  1. **Phase A - Auth Defense & Environment Security**: Add `express-rate-limit` to `/auth/login` and environment boot checks.
  2. **Phase B - Database Sequence Migration**: Create PostgreSQL sequences for daily order and annual PO generation.
  3. **Phase C - Core Domain Services Extraction**: Extract business logic from `orders.controller.js`, `inventory.controller.js`, and `suppliers.controller.js` into clean `src/services/` modules (`order.service.js`, `inventory.service.js`, `procurement.service.js`).
  4. **Phase D - API Envelope & Query Standardization**: Standardize top-level `{ data, pagination }` envelopes and add `start_date` / `end_date` filters.
* **Consequences**:
  * Each step is independently verifiable with clean regression boundaries.

### ADR-006: Dual-Prop Contract Resolution for Modal & Drawer Footers (`footer` / `actions`)
* **Status**: Accepted (2026-11-07)
* **Context**: All 11 drawers and 5 modals pass custom action buttons via `footer={...}`, while `Drawer.jsx` and `Modal.jsx` defined the prop as `actions`. This caused modal footers ("Complete Sale & Print", "Print Thermal") to be completely omitted and drawer footers to fall back to default buttons with unbound `onSubmit` handlers.
* **Decision**: Update `Drawer.jsx` and `Modal.jsx` to accept both props interchangeably using `const footerContent = footer || actions;`. If custom actions or footer JSX are provided, render them directly in the footer container.
* **Consequences**:
  * 100% backward-compatible; immediately restores primary action buttons across all 16 drawers and modals without altering call-site code.
  * Prevents silent prop-mismatch regressions in future drawer or modal implementations.

### ADR-007: Zero-Dependency Flat SVG Vector Icon System (`SvgIcon.jsx`)
* **Status**: Accepted (2026-11-07)
* **Context**: `SvgIcon.jsx` was missing 16 icon glyphs actively used across the app (`alert-triangle`, `cash`, `card`, `qr`, `printer`, `search`, `trash`, `x`, `plus`, `refresh-cw`, `eye`, `eye-off`, `shield`, `shopping-cart`, `chevron-down`, `info`, and Kebab menu icons `clock`, `copy`, `edit`, `lock`), falling back to generic default circles.
* **Decision**: Expand `SvgIcon.jsx` with native 1.8px-stroke SVG vector glyphs adhering to the Tactile Industrial Soft UI standard (no emojis, zero external runtime package dependencies).
* **Consequences**:
  * Preserves minimal bundle size and avoids adding `@phosphor-icons/react` or `lucide-react` dependencies.
  * Resolves blank circle icons across data tables, kebab dropdowns, payment tender selectors, and receipt modals.

### ADR-008: Polymorphic Toast Notification Engine & Lifecycle Architecture
* **Status**: Accepted (2026-11-07)
* **Context**: `ToastContext.jsx` defined `addToast(message, type, durationMs)`, but callers invoked `toast.success(title, description)`. The second string argument was evaluated as `durationMs`, causing `'Description' > 0` to return `false`, which completely dropped descriptions and broke the 4000ms auto-dismiss timer.
* **Decision**: Implement a polymorphic signature in `ToastContext.jsx`:
  * If the 2nd argument is a string, treat it as `description` and apply default 4000ms timeout (`toast.success(title, description, durationMs)`).
  * If the 2nd argument is numeric or omitted, treat it as duration (`toast.success(message, durationMs)`).
  * Update UI rendering to display a bold title heading and standard body description.
* **Consequences**:
  * Toast notifications display both concise action summaries and descriptive details.
  * Auto-dismiss timers function reliably across all screens without leaving stale alerts on screen.

### ADR-009: Selective Code-Splitting & Backoffice Lazy-Loading (`bundle-dynamic-imports`)
* **Status**: Accepted (2026-11-07)
* **Context**: `App.jsx` eagerly bundled all 10 views into a single 343 kB bundle, slowing cold boot times on counter touchscreens and tablets.
* **Decision**: Adopt selective code-splitting:
  * Eagerly bundle front-of-house high-velocity views: `POS.jsx` and `Login.jsx`.
  * Dynamically load backoffice views via `React.lazy()` and `Suspense`: `Dashboard.jsx`, `Catalog.jsx`, `Inventory.jsx`, `Customers.jsx`, `Suppliers.jsx`, `SalesHistory.jsx`, `Staff.jsx`, and `Settings.jsx`.
* **Consequences**:
  * Significantly reduces initial chunk payload for cashiers at the front counter.
  * Administrative and reporting modules download asynchronously on demand.

### ADR-010: Philippine BIR VAT-Inclusive Retail Pricing Standardization
* **Status**: Accepted (2026-11-07)
* **Context**: `POS.jsx` labeled line 507 as `12% Statutory VAT (Included)`, but mathematically both `CartContext` and `orders.controller.js` added 12% on top of the subtotal (Tax-Exclusive).
* **Decision**: Standardize on the Philippine Bureau of Internal Revenue (BIR) retail standard: menu selling prices (e.g. ₱175 Spanish Latte) are VAT-inclusive. Derive VAT as:
  $$\text{VAT} = \text{Total} - \frac{\text{Total}}{1.12}$$
  Harmonize both `CartContext.jsx` and `orders.controller.js` to ensure checkout totals match menu prices exactly.
* **Consequences**:
  * Eliminates checkout sticker shock; customers pay the exact printed menu price.
  * Thermal receipts correctly itemize the 12% statutory tax portion without extra billing additions.

### ADR-011: 80mm ESC/POS Thermal Receipt Print Isolation via `@media print`
* **Status**: Accepted (2026-11-07)
* **Context**: Clicking "Print Thermal" in `ReceiptModal.jsx` called `window.print()`, dumping the active viewport, backdrop modal scrim, and background app shell.
* **Decision**: Add dedicated `@media print` rules in `index.css`:
  * Hide all `body *` elements by default during print.
  * Display and position `#printable-receipt` isolated on continuous 80mm roll dimensions ($72\text{mm}-80\text{mm}$ printable width, $0\text{mm}$ margins, monospace typography, crisp borders).
* **Consequences**:
  * Produces authentic, clean physical thermal receipts on ESC/POS printers and clean PDF exports without third-party libraries.

### ADR-012: Touchscreen Counter Ergonomics & Web Accessibility Standards
* **Status**: Accepted (2026-11-07)
* **Context**: POS cart buttons were $24\text{px}$ (causing touch slips); number inputs lacked mobile keypads; dialogs lacked focus trapping, `role="dialog"`, and `aria-modal="true"`; and reduced-motion preferences were ignored.
* **Decision**:
  1. Expand POS cart quantity and row action touch targets to min $36\text{px}-40\text{px}$ hit areas with `touch-manipulation`.
  2. Add `inputMode="decimal"` on all currency inputs in modals and drawers.
  3. Add `role="dialog"`, `aria-modal="true"`, and keyboard focus trapping to `Modal.jsx` and `Drawer.jsx`.
  4. Add `@media (prefers-reduced-motion: reduce)` rules in `index.css` to respect OS motion flags.
  5. Add Cashier RBAC guards to `Settings.jsx` and `AppShell.jsx` to prevent cashiers from viewing or altering store settings.
* **Consequences**:
  * Improves counter ergonomics during high-volume cashier shifts.
  * Meets Web Interface Guidelines and WCAG AA accessibility standards.

### ADR-013: Direct Flex Child Button Alignment & Tactile Roasted Coffee Bean Vector
* **Status**: Accepted (2026-11-07)
* **Context**:
  1. `Button.jsx` wrapped `{children}` inside an un-styled `<span>`, breaking the button's `inline-flex` layout whenever buttons passed an icon and text label (e.g., `<Button><SvgIcon ... /><span>Label</span></Button>`). This caused the icon to wrap onto a line above the label (evident in "+ New" and "PROCEED TO PAYMENT").
  2. The catalog and POS product placeholder icon rendered a broken solid circle with an off-center cutout (`M12 2C6.5 2 2 6.8...`), appearing as an unbranded dot/eyeball rather than a coffee bean.
* **Decision**:
  1. Remove the wrapping `<span>` in `Button.jsx`, rendering `{children}` directly into `<button className="inline-flex items-center justify-center gap-2 whitespace-nowrap ...">`. Add `flex-shrink-0 inline-block align-middle` to `SvgIcon.jsx`.
  2. Implement an authentic, hand-crafted Roasted Coffee Bean SVG geometry: a tilted organic bean silhouette in Roasted Bean Brown (`#6D381A`) featuring a golden crema S-curved center crease (`#FEF3C7`), integrated across `POS.jsx`, `Catalog.jsx`, and `SvgIcon.jsx` (`name="bean"` / `name="coffee-bean"`).
* **Consequences**:
  * All icon buttons across the entire application align horizontally with vertical optical centering and zero vertical line-wrapping.
  * All products without uploaded artwork display an unmistakable, premium roasted coffee bean badge.

### ADR-014: Production Clean-up: Drawer Ergonomics, Subtext & Diagnostic Switcher Removal
* **Status**: Accepted (2026-11-07)
* **Context**:
  1. Slide-in drawers were cramped at 460px default width and lacked descriptive context in headers, creating crowded input forms.
  2. The top bar displayed a diagnostic "Checking API Health... / API & Postgres 16 Online" pill suited only for development scaffolding.
  3. The POS terminal and Sales History header included unauthenticated demo role switcher pills (`Demo Role Switcher: Cashier / Admin` and `Switch to Cashier`), exposing unauthorized privilege switching directly in production screens.
* **Decision**:
  1. Expand `Drawer.jsx` default width from `max-w-[460px]` to `max-w-[540px]`, increase header/body padding (`px-7 py-5`), and support a dedicated `subtitle` prop.
  2. Add informative context subtitles across all 10 drawer callers (`StaffDrawer`, `ProductDrawer`, `AdjustStockDrawer`, `CreatePoDrawer`, `CustomerDrawer`, `QuickCustomerDrawer`, `ReceivePoDrawer`, `SupplierDrawer`, `OrderDetailsDrawer`, `CustomerHistoryDrawer`).
  3. Remove the diagnostic API Health pill from `AppShell.jsx` top bar.
  4. Remove the demo role switcher controls from `POS.jsx` and `SalesHistory.jsx`, retaining only authentic user identity badges.
* **Consequences**:
  * Form inputs in slide-in drawers have spacious breathing room, clear purpose descriptions, and improved touch ergonomics.
  * Eliminates clutter and security anti-patterns from the cashier terminal and transaction history.

### ADR-015: Client-side Image Compression, Nav Persistence, Top-Right Toasts & WCAG AA Refactoring
* **Status**: Accepted (2026-11-07)
* **Context**:
  1. Product image upload in `ProductDrawer.jsx` was non-functional due to an event prop mismatch (`onFileSelect` vs `onChange`).
  2. Products in the database lacked seeded artwork, causing the coffee bean fallback icon to display for all items.
  3. When the sidebar was minimized/collapsed, clicking a navigation item caused the menu to un-collapse because `collapsed` state was not persisted across page unmounts.
  4. Toast notifications rendered in the bottom-right corner, obscuring footer actions.
  5. The multi-skill audit identified accessibility and performance gaps: missing form label bindings when `name` was omitted in `Input.jsx`, dead health checks in `App.jsx`, un-deferred table filtering, and missing ARIA roles on menus and dialogs.
* **Decision**:
  1. Fix `ImageDropzone.jsx` to support dual props (`onChange` and `onFileSelect`) and introduce client-side `<canvas>` image compression (max 600×600 JPEG at 0.85 quality) to produce lightweight Base64 Data URLs storing directly in PostgreSQL `image_url TEXT`.
  2. Seed authentic curated café photography into `001_cafe_seeds.sql` for all default catalog items.
  3. Persist sidebar `collapsed` state in `localStorage` (`cc_sidebar_collapsed`) within `AppShell.jsx`, allowing minimized navigation icons to redirect directly without expanding the menu.
  4. Reposition toast notification stack to `fixed top-5 right-5` with `slide-in-from-top-2` in `ToastContext.jsx`.
  5. Refactor `Input.jsx` with `useId()` fallback and `aria-invalid`/`aria-describedby` linking.
  6. Add ARIA menu semantics (`role="menu"`, `role="menuitem"`, `aria-haspopup="menu"`) and $44\text{px}$ touch targets to `KebabMenu.jsx`.
  7. Add `aria-labelledby` and `aria-describedby` to `Modal.jsx` and `Drawer.jsx`.
  8. Apply `useDeferredValue` to search inputs in `Catalog.jsx` and `Inventory.jsx` to optimize typing responsiveness.
* **Consequences**:
  * Product images upload and render seamlessly in both Catalog and POS views with authentic seeded imagery.
  * Sidebar stays minimized during workflow transitions across all screens.
  * Toasts appear unobtrusively in the top-right corner.
  * Form fields and dialogs fully satisfy WCAG 2.2 AA accessibility standards.

### ADR-016: UI Refinement: Drawer Standardization, Dynamic Dashboard Analytics, In-Column Kebabs & Skeleton Loaders
* **Status**: Accepted (2026-11-07)
* **Context**:
  1. Adding a category opened a centered modal dialog (`CategoryModal.jsx`), breaking the established design rule that all CRUD entities use right-aligned slide-in drawers.
  2. The Dashboard timeframe selector (`Today | Last 7 Days | This Month`) was inert; `fetchStats` did not pass the timeframe to the backend, and the backend only aggregated current date.
  3. Every data view flashed raw "Loading..." text strings rather than smooth shimmer placeholders.
  4. Data tables featured a wide dedicated "Actions" column at the far right edge, creating horizontal clutter and causing kebab dropdown menus to clip against the viewport edge.
  5. Redundant action buttons (such as `[Inspect]` in Customers and `[Adjust Stock]` in Inventory) duplicated the actions already contained in the kebab menu.
* **Decision**:
  1. Converted category creation/editing from `CategoryModal.jsx` to a slide-in drawer (`CategoryDrawer.jsx`) matching `ProductDrawer` and `CustomerDrawer`.
  2. Implemented dynamic timeframe filtering in `backend/src/controllers/settings.controller.js` (`?timeframe=today|7d|month`), providing intraday 2-hour pacing for Today, 7-day daily pacing for 7D, and rolling multi-week pacing for Month, with active reactivity in `Dashboard.jsx`.
  3. Created reusable tactile skeleton components (`TableSkeleton`, `CardSkeleton`, `ChartSkeleton`, `Skeleton`) in `frontend/src/components/common/Skeleton.jsx` and integrated them across all 7 views (`Catalog`, `Inventory`, `Customers`, `Suppliers`, `SalesHistory`, `Staff`, `Dashboard`, and `POS`).
  4. Removed the dedicated trailing "Actions" column from all tables and moved `<KebabMenu align="left" ... />` directly into the first column beside the entity name. Setting `align="left"` opens dropdown menus inward towards the center of the table, eliminating out-of-bounds clipping.
  5. Eliminated redundant inline buttons (`[Inspect]`, `[Adjust Stock]`), routing all entity management actions cleanly through the first-column kebab menu.
* **Consequences**:
  * Unified CRUD UX across all store operations via slide-in drawers.
  * Real-time analytical pacing on the executive dashboard across Today, 7-Day, and Monthly windows.
  * Zero layout shift or flashing during data fetches across all screens.
  * Clean, scannable data tables with zero clipped dropdown menus.

### ADR-017: Minimized Navigation Tooltips, Production Splash Content & Forgot Password Assistance
* **Status**: Accepted (2026-11-07)
* **Context**:
  1. When the sidebar was collapsed to 64px icon rail, hovering icons displayed no visual tooltip indicating the page destination.
  2. The login splash screen displayed developer-oriented boilerplate ("Tactile Industrial Soft UI POS terminal featuring 12% statutory VAT..." and "Port 4501 · Port 4500 · PostgreSQL 16") instead of authentic customer/staff brand messaging.
  3. Clicking "Forgot password?" only flashed a fleeting error toast and failed to offer an actionable recovery workflow.
* **Decision**:
  1. Implemented floating tactile tooltips (`left-[calc(100%+10px)]`) with arrow indicators and native `title` tags across all navigation items in `AppShell.jsx`, enabling smooth hover labels without viewport clipping (`overflow-visible` on collapsed nav).
  2. Replaced developer technical jargon on the `Login.jsx` splash panel with authentic artisan roastery branding ("Craft espresso roastery, precision batch inventory, and lightning-fast register operations. Handcrafted daily in every cup.") and removed port diagnostic text.
  3. Created `ForgotPasswordModal.jsx` and backend endpoint `POST /api/v1/auth/forgot-password`:
     - Verifies staff accounts in PostgreSQL.
     - Logs reset requests and provides clear store administrator contact instructions.
     - Offers one-click demo credential restoration for frictionless classroom and testing use.
* **Consequences**:
  * Minimized icon navigation is intuitive and scannable with instant tooltips.
  * The login experience is professional, clean, and authentic to a high-end coffee roastery.
  * Baristas and test users can troubleshoot credentials through a structured, functional modal dialog.

### ADR-018: Unsaved Changes Guard Dialog for Slide-in CRUD Drawers
* **Status**: Accepted (2026-11-07)
* **Context**:
  * Users typing into slide-in drawers (*Add Product, Edit Category, Add Staff, Customer Enrollment, Adjust Stock, Create PO, Supplier Registration*) could accidentally lose form progress by clicking outside on the backdrop scrim, pressing Escape, or clicking Cancel / 'X'.
* **Decision**:
  1. Enhanced [`Drawer.jsx`](file:///c:/Users/ETI/source/repos/POS%20invertory%20Systems/frontend/src/components/drawers/Drawer.jsx) with a dual-layer unsaved changes detection system:
     - **Prop Layer**: Accepts `isDirty` boolean or dirty-checking callback.
     - **DOM Inspection Fallback Layer**: Automatically scans input, textarea, and select elements inside the drawer panel for non-empty or modified values.
  2. Guarded all four dismissal vectors:
     - Backdrop overlay click (`onClick={handleRequestClose}`)
     - Top-right 'X' close button (`onClick={handleRequestClose}`)
     - Escape keyboard shortcut (`handleKeyDown`)
     - Sticky footer "Cancel" button (event capture interception)
  3. Rendered a centered confirmation modal dialog (`role="alertdialog"`, `z-[70]`):
     - **Discard Changes** (red danger button) terminates the drawer and discards unsaved entries.
     - **Keep Editing** (default focus outline) dismisses the warning dialog and retains the user's typed inputs.
  4. Enabled across all CRUD drawers: `ProductDrawer`, `CategoryDrawer`, `StaffDrawer`, `CustomerDrawer`, `QuickCustomerDrawer`, `AdjustStockDrawer`, `CreatePoDrawer`, and `SupplierDrawer`.
* **Consequences**:
  * Eliminates accidental data loss across all operational store drawers.
  * Provides consistent, tactile confirmation dialogs conforming to web interface guidelines.

### ADR-019: Codification of Proactive Clarification with Options
* **Status**: Accepted (2026-11-07)
* **Context**:
  * Complex architectural and design decisions require direct alignment with user expectations rather than agent assumptions.
* **Decision**:
  * Formally codified **Rule 5** into [`AGENTS.md`](file:///c:/Users/ETI/source/repos/POS%20invertory%20Systems/AGENTS.md), [`GEMINI.md`](file:///c:/Users/ETI/source/repos/POS%20invertory%20Systems/GEMINI.md), and [`CLAUDE.md`](file:///c:/Users/ETI/source/repos/POS%20invertory%20Systems/CLAUDE.md):
    - Whenever a user prompt contains ambiguities, multiple viable options, or unclear requirements, the agent must never guess or make unilateral assumptions.
    - The agent must proactively ask the user multiple-choice questions with options using the `ask_question` tool, placing the recommended choice first with `(Recommended)`.
* **Consequences**:
  * Ensures systematic alignment on all future features, refactorings, and design decisions before code is executed.
