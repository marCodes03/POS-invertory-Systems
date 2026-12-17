# Project Requirements & Feature Decisions Log (`decisions.md`)

This document is the official, persistent record of **User-Driven Decisions** regarding system requirements, scope, features, UX/UI patterns, and business rules for the **Copper Crema Coffee & Roastery POS & Inventory Management System**.

> **Antigravity Operating Rule:**
> Whenever a project is a **system** or is explicitly designated as a system (e.g., POS system, ERP, CRM, inventory system, booking system), the agent and engineers **MUST** create and continuously maintain this `decisions.md` log. Every time the user specifies, clarifies, or approves a requirement, feature, design choice, or behavioral rule, it must be recorded here with its context, user decision, rationale, and implementation status.
>
> *Note: For technical and architecture-level decisions (code structure, database schema, protocols, and internal services), refer to [`decision.md`](./decision.md).*

---

## Decision Records Index

| Decision ID | Date | Area | Title | Status |
| :--- | :--- | :--- | :--- | :--- |
| [**UD-001**](#ud-001-12-bir-inclusive-statutory-vat-model) | 2026-11-07 | Pricing & Financials | 12% BIR-Inclusive Statutory VAT Model | Approved & Implemented |
| [**UD-002**](#ud-002-roasted-coffee-bean-svg-vector-fallback) | 2026-11-07 | Catalog & POS UI | Roasted Coffee Bean SVG Vector Fallback for Missing Product Images | Approved & Implemented |
| [**UD-003**](#ud-003-drawer-ergonomics-540px-width-and-purpose-subtitles) | 2026-11-07 | UX & Form Ergonomics | Drawer Ergonomics: 540px Width, Subtitles & Removal of Dev Switchers | Approved & Implemented |
| [**UD-004**](#ud-004-persistent-minimized-sidebar-navigation) | 2026-11-07 | Navigation UX | Persistent Minimized Sidebar Navigation (No Auto-Expansion on Icon Click) | Approved & Implemented |
| [**UD-005**](#ud-005-top-right-notification-toast-placement) | 2026-11-07 | Notification UX | Top-Right Notification Toast Placement | Approved & Implemented |
| [**UD-006**](#ud-006-category-form-standardized-as-a-slide-in-drawer) | 2026-11-07 | Catalog CRUD UX | Category Form Standardized as a Slide-in Drawer (`CategoryDrawer.jsx`) | Approved & Implemented |
| [**UD-007**](#ud-007-interactive-dashboard-timeframe-filtering) | 2026-11-07 | Analytics & Reporting | Interactive Dashboard Timeframe Filtering (`Today`, `Last 7 Days`, `This Month`) | Approved & Implemented |
| [**UD-008**](#ud-008-tactile-shimmer-skeleton-loaders-across-all-screens) | 2026-11-07 | Loading & Feedback UX | Tactile Shimmer Skeleton Loaders Across All Screens (No Raw "Loading...") | Approved & Implemented |
| [**UD-009**](#ud-009-in-column-kebab-menu-placement-and-action-column-elimination) | 2026-11-07 | Data Tables UX | In-Column Kebab Menu Placement & Dedicated Action Column Elimination | Approved & Implemented |
| [**UD-010**](#ud-010-removal-of-redundant-table-action-buttons) | 2026-11-07 | Data Tables UX | Removal of Redundant Action Buttons (`[Inspect]`, `[Adjust Stock]`) | Approved & Implemented |
| [**UD-011**](#ud-011-hover-tooltips-on-minimized-navigation-rail) | 2026-11-07 | Navigation UX | Minimized Sidebar Icon Rail Hover Tooltips with Page Titles | Approved & Implemented |
| [**UD-012**](#ud-012-artisan-roastery-login-branding-and-port-removal) | 2026-11-07 | Authentication UX | Artisan Roastery Login Splash Messaging (Removal of Port Diagnostics) | Approved & Implemented |
| [**UD-013**](#ud-013-forgot-password-recovery-modal-and-account-verification) | 2026-11-07 | Authentication UX | Interactive "Forgot Password?" Recovery Modal with Demo Account Helper | Approved & Implemented |
| [**UD-014**](#ud-014-unsaved-changes-guard-modal-for-crud-drawers) | 2026-11-07 | Form Data Integrity | Unsaved Changes Guard Warning Modal for all Slide-in CRUD Drawers | Approved & Implemented |
| [**UD-015**](#ud-015-proactive-clarification-with-options-via-ask_question) | 2026-11-07 | Agent Operational Rule | Proactive Clarification with Structured Options via `ask_question` Tool | Approved & Codified |
| [**UD-016**](#ud-016-mandatory-decisionsmd-for-all-system-projects) | 2026-11-07 | Agent Operational Rule | Mandatory `decisions.md` Record Keeping for System Projects | Approved & Codified |
| [**UD-017**](#ud-017-frontend-performance-code-cleanup--vat-inclusive-sample-preview) | 2026-11-07 | Performance & Code Hygiene | Frontend Performance Optimization, App.jsx Showcase Cleanup & VAT Math | Approved & Implemented |
| [**UD-018**](#ud-018-screen-state-persistence--unauthenticated-route-protection) | 2026-11-07 | Routing & Session UX | Screen State Persistence (`localStorage`) & Strict Unauthenticated Login Protection | Approved & Implemented |
| [**UD-019**](#ud-019-configurable-discount-tiers--checkout-qr-counter-display) | 2026-11-07 | Store Settings & POS Checkout | Configurable Discount Tiers & Checkout QR Photo with Counter Fullscreen Zoom | Approved & Implemented |
| [**UD-020**](#ud-020-debit--credit-payment-method-coming-soon-guard) | 2026-11-07 | POS Checkout UX | Debit / Credit Payment Method Visually Disabled with "Coming Soon" Badge | Approved & Implemented |
| [**UD-021**](#ud-021-tactile-ui-motion-and-symmetric-exit-animations) | 2026-11-07 | UI Motion & Tactile Feedback | Tactile UI Motion, Touch Ergonomics & Symmetric Exit Animations | Approved & Implemented |
| [**UD-022**](#ud-022-authenticated-screen-persistence-strict-sign-out--pos-logout-action) | 2026-11-07 | Session UX & Routing | Authenticated Screen Persistence, Strict Sign-Out & Direct POS Log Out | Approved & Implemented |
| [**UD-023**](#ud-023-mandatory-feature-requirements-documentation-sync) | 2026-11-07 | System Documentation & Governance | Mandatory Feature Requirements Documentation Sync on Code Changes | Approved & Codified |
| [**UD-024**](#ud-024-mandatory-skill-installation-before-environment-setup-for-system-projects) | 2026-11-07 | Project Scaffolding & Agent Operating Rules | Mandatory Skill Installation Before Environment Setup (Node/Docker) for System Projects | Approved & Codified |
| [**UD-025**](#ud-025-multiple-merchant-payment-qr-codes-with-auto-save--1-tap-checkout-provider-switching) | 2026-11-09 | Store Settings & POS Checkout | Multiple Merchant Payment QR Codes with Auto-Save & 1-Tap Checkout Provider Switching | Approved & Implemented |
| [**UD-026**](#ud-026-resolution-of-foreign-key-violation-for-qr-tender-code) | 2026-11-09 | POS Terminal & Payment Database | Resolution of Foreign Key Violation for QR Tender Code | Approved & Implemented |
| [**UD-027**](#ud-027-documentation-reconciliation--feature-alignment-with-production-codebase) | 2026-11-09 | Documentation Governance & Architecture | Documentation Reconciliation & Feature Alignment with Production Codebase | Approved & Adopted |

---

## Detailed Decision Entries

### UD-001: 12% BIR-Inclusive Statutory VAT Model
* **Date**: 2026-11-07
* **Area**: Pricing, Cashier Checkout, Financial Reporting
* **Context**: Philippine Bureau of Internal Revenue (BIR) regulations require that consumer-facing retail and restaurant menu prices include statutory 12% VAT. Previously, the math calculated 12% on top of the subtotal (exclusive), causing checkout sticker shock.
* **User Requirement**: Prices displayed on the menu must be the exact final price paid by customers at checkout, with the 12% statutory tax calculated backwards as tax-inclusive:
  $$\text{VAT} = \text{Total} - \frac{\text{Total}}{1.12}$$
* **Implementation**:
  * Updated `frontend/src/context/CartContext.jsx` and `backend/src/controllers/orders.controller.js`.
  * Thermal receipts itemize: `Subtotal (VAT-Exempt)`, `12% Statutory VAT (Included)`, and `Net Cashier Tender`.
* **Status**: Approved & Implemented.



---

### UD-002: Roasted Coffee Bean SVG Vector Fallback for Missing Product Images
* **Date**: 2026-11-07
* **Area**: Product Catalog & POS Terminal
* **Context**: Products without uploaded images were displaying an unbranded circle/dot glyph or a broken image indicator.
* **User Requirement**: When a product has no image, automatically render an authentic Tactile Roasted Coffee Bean icon. When an image exists, use the uploaded image.
* **Implementation**:
  * Designed an authentic tilted roasted coffee bean SVG geometry with golden crema S-curved center groove in `SvgIcon.jsx` (`name="bean"` / `name="coffee-bean"`).
  * Implemented fallback rendering with `onError` handling across `Catalog.jsx`, `POS.jsx`, and `ProductDrawer.jsx`.
* **Status**: Approved & Implemented.



---

### UD-003: Drawer Ergonomics: 540px Width, Subtitles & Removal of Dev Switchers
* **Date**: 2026-11-07
* **Area**: Slide-in Drawers, App Header, Terminal Layout
* **Context**: Slide-in drawers were cramped at 460px; drawers lacked explanatory subtitles; the top bar displayed a diagnostic API Health pill; and the POS terminal displayed demo role switcher buttons.
* **User Requirement**: Expand drawer width for touch-friendly ergonomics, provide clear descriptive subheadings under drawer titles, and remove development pills and demo role switchers from production views.
* **Implementation**:
  * Expanded `Drawer.jsx` to `max-w-[540px]` with `px-7 py-5` spacing and a `subtitle` prop.
  * Added context subtitles to all 10 drawer views.
  * Removed API health diagnostics and cashier/admin switcher buttons from `AppShell.jsx`, `POS.jsx`, and `SalesHistory.jsx`.
* **Status**: Approved & Implemented.



---

### UD-004: Persistent Minimized Sidebar Navigation
* **Date**: 2026-11-07
* **Area**: Layout & Navigation
* **Context**: When the sidebar was collapsed into the 64px icon rail, clicking an icon caused the menu to un-collapse and expand, disorienting the user.
* **User Requirement**: When the menu is minimized and the user clicks an icon, the menu should **not** open or expand; it must redirect directly to the clicked page while maintaining the collapsed rail state.
* **Implementation**:
  * Persisted `collapsed` state in `localStorage` (`cc_sidebar_collapsed`) within `frontend/src/components/layout/AppShell.jsx`.
  * Removed automatic expansion on navigation item selection.
* **Status**: Approved & Implemented.



---

### UD-005: Top-Right Notification Toast Placement
* **Date**: 2026-11-07
* **Area**: Notifications & Feedback
* **Context**: Toasts were rendering in the bottom-right corner, obscuring cart checkouts, pagination buttons, and drawer actions.
* **User Requirement**: Toast messages should appear in the **top right** corner of the screen.
* **Implementation**:
  * Repositioned toast stack in `frontend/src/context/ToastContext.jsx` to `fixed top-5 right-5 z-[80]`.
  * Added smooth `slide-in-from-top-2` CSS transition animations.
* **Status**: Approved & Implemented.



---

### UD-006: Category Form Standardized as a Slide-in Drawer (`CategoryDrawer.jsx`)
* **Date**: 2026-11-07
* **Area**: Product Catalog & Store Operations
* **Context**: Creating or editing a category opened a centered modal dialog (`CategoryModal.jsx`), breaking the established rule that all CRUD forms slide in from the right.
* **User Requirement**: Category creation and editing must be a slider (slide-in drawer), matching all other CRUD entities.
* **Implementation**:
  * Created `frontend/src/components/drawers/CategoryDrawer.jsx` with category name, SKU prefix, color accent picker, and display order.
  * Replaced `CategoryModal` in `Catalog.jsx` with `CategoryDrawer`.
* **Status**: Approved & Implemented.



---

### UD-007: Interactive Dashboard Timeframe Filtering (`Today`, `Last 7 Days`, `This Month`)
* **Date**: 2026-11-07
* **Area**: Executive Dashboard & Telemetry
* **Context**: The timeframe selector buttons on the dashboard were purely cosmetic; clicking `Today`, `Last 7 Days`, or `This Month` did not refresh or re-query the backend.
* **User Requirement**: `Today`, `Last 7 Days`, and `This Month` must be fully functional, updating the revenue cards, pacing graphs, and best-seller rankings in real time.
* **Implementation**:
  * Updated `backend/src/controllers/settings.controller.js` to accept `?timeframe=today|7d|month`.
  * Today renders intraday 2-hour pacing bars; 7D renders daily pacing; Month renders weekly pacing.
  * Added timeframe state in `Dashboard.jsx` that triggers re-fetch on tab change.
* **Status**: Approved & Implemented.



---

### UD-008: Tactile Shimmer Skeleton Loaders Across All Screens
* **Date**: 2026-11-07
* **Area**: Global Loading State & Perceived Performance
* **Context**: Views flashed raw `"Loading..."` text strings or blank areas while data was fetching, causing visual layout shifts.
* **User Requirement**: Add a skeleton loader in all screens so users see clean shimmer placeholders during data fetching.
* **Implementation**:
  * Created reusable shimmer skeleton components (`TableSkeleton`, `CardSkeleton`, `ChartSkeleton`, `Skeleton`) in `frontend/src/components/common/Skeleton.jsx`.
  * Integrated across all 8 screens: `Catalog`, `Inventory`, `Customers`, `Suppliers`, `SalesHistory`, `Staff`, `Dashboard`, and `POS`.
* **Status**: Approved & Implemented.



---

### UD-009: In-Column Kebab Menu Placement & Dedicated Action Column Elimination
* **Date**: 2026-11-07
* **Area**: Data Tables & Context Menus
* **Context**: Data tables had a dedicated trailing "Actions" column at the far right. The column wasted horizontal space, and the kebab dropdowns clipped past the right edge of the table/screen.
* **User Requirement**: No need for the entire column for the kebab. The kebab menu must be placed in the first column directly after the entity name, and kebab dropdowns must never clip or go out of bounds.
* **Implementation**:
  * Removed the trailing `ACTIONS` table header and cells across all tables.
  * Injected `<KebabMenu align="left" ... />` directly into the first column flexbox beside the primary entity name.
  * Setting `align="left"` opens the dropdown menu inward toward the center of the table, completely eliminating out-of-bounds clipping.
* **Status**: Approved & Implemented.



---

### UD-010: Removal of Redundant Table Action Buttons
* **Date**: 2026-11-07
* **Area**: Data Tables & Usability
* **Context**: Customers table displayed an `[Inspect]` button beside the kebab, and Inventory displayed an `[Adjust Stock]` button beside the kebab, creating redundant actions on every row.
* **User Requirement**: Remove redundant action buttons; all row actions must be cleanly housed inside the row's kebab menu.
* **Implementation**:
  * Removed `[Inspect]` button from `Customers.jsx` (accessible via Kebab $\to$ "Inspect History").
  * Removed `[Adjust Stock]` button from `Inventory.jsx` (accessible via Kebab $\to$ "Edit Stock").
* **Status**: Approved & Implemented.



---

### UD-011: Minimized Sidebar Icon Rail Hover Tooltips with Page Titles
* **Date**: 2026-11-07
* **Area**: Layout & Navigation
* **Context**: In collapsed sidebar mode, baristas and managers saw only icons without text labels, forcing them to guess where an icon led.
* **User Requirement**: In the minimized menu, hovering the icons must show a tooltip with the title of the page.
* **Implementation**:
  * Implemented floating tactile tooltips in `frontend/src/components/layout/AppShell.jsx` on collapsed navigation items.
  * Positioned to the right of the rail (`left-[calc(100%+10px)]`) with a subtle pointer arrow, dark slate background, warm crema text, and native `title` fallbacks.
* **Status**: Approved & Implemented.



---

### UD-012: Artisan Roastery Login Splash Messaging (Removal of Port Diagnostics)
* **Date**: 2026-11-07
* **Area**: Authentication & Brand Identity
* **Context**: The login screen right splash card showed developer technical details ("Port 4501 · Port 4500 · PostgreSQL 16" and technical architecture notes) rather than authentic café branding.
* **User Requirement**: Replace unrelated developer descriptions with authentic roastery branding.
* **Implementation**:
  * Replaced technical port descriptions on `frontend/src/pages/Login.jsx` with:
    > *"Craft espresso roastery, precision batch inventory, and lightning-fast register operations. Handcrafted daily in every cup."*
  * Removed all localhost port strings from the visual splash panel.
* **Status**: Approved & Implemented.



---

### UD-013: Interactive "Forgot Password?" Recovery Modal with Demo Account Helper
* **Date**: 2026-11-07
* **Area**: Authentication & Staff Operations
* **Context**: Clicking "Forgot password?" on the login page merely flashed an inert toast message without providing a way to recover access.
* **User Requirement**: "Forgot password?" must be functional and assist users in restoring or resetting access.
* **Implementation**:
  * Created `frontend/src/components/modals/ForgotPasswordModal.jsx`.
  * Created backend API endpoint `POST /api/v1/auth/forgot-password` that verifies staff emails in PostgreSQL, logs audit requests, and provides immediate guidance.
  * Added one-click demo credential restoration (`Alex Rivera - Admin` and `Maria Santos - Cashier`) for classroom and evaluation use.
* **Status**: Approved & Implemented.



---

### UD-014: Unsaved Changes Guard Warning Modal for all Slide-in CRUD Drawers
* **Date**: 2026-11-07
* **Area**: Form Data Integrity & UX Ergonomics
* **Context**: If a user typed data into an "Add" or "Edit" slider drawer and accidentally clicked outside on the backdrop, clicked the top 'X', pressed Escape, or clicked Cancel, all typed input was instantly discarded without warning.
* **User Requirement**: When a slider has a value (form is dirty/modified), show a warning modal when the user clicks outside the slider, clicks cancel, or clicks the 'X' on top, preventing accidental data loss.
* **Implementation**:
  * Updated `frontend/src/components/drawers/Drawer.jsx` with dirty checking:
    1. Evaluates explicit `isDirty` prop or function.
    2. Fallback DOM scanner inspects all `input`, `textarea`, and `select` elements inside the drawer for non-empty or altered values.
  * Intercepts all dismissal triggers: backdrop overlay click, top-right 'X' button, Escape key, and footer Cancel button.
  * Renders a tactile confirmation alert dialog (`Discard Changes` vs. `Keep Editing`).
  * Enabled across all 8 CRUD drawers: `ProductDrawer`, `CategoryDrawer`, `StaffDrawer`, `CustomerDrawer`, `QuickCustomerDrawer`, `AdjustStockDrawer`, `CreatePoDrawer`, and `SupplierDrawer`.
* **Status**: Approved & Implemented.



---

### UD-015: Proactive Clarification with Structured Options via `ask_question` Tool
* **Date**: 2026-11-07
* **Area**: Agent Behavior & Workflow
* **Context**: Complex systems involve tradeoffs and requirements that should not be assumed unilaterally by the agent.
* **User Requirement**: Ask the user with options whenever there is any ambiguity or lack of clarity in a prompt.
* **Implementation**:
  * Codified into `AGENTS.md`, `GEMINI.md`, and `CLAUDE.md` as a mandatory operating rule:
    - Never assume or guess.
    - Proactively ask structured multiple-choice questions with options using the `ask_question` tool.
    - Place recommended choice first with `(Recommended)`.
* **Status**: Approved & Codified.


---

### UD-016: Mandatory `decisions.md` Record Keeping for System Projects
* **Date**: 2026-11-07
* **Area**: Documentation & System Governance
* **Context**: System projects (POS, ERP, inventory, CRM) require a persistent, accessible record of user-driven requirements and decisions throughout their lifecycle.
* **User Requirement**: Create a `decisions.md` file to record decisions made by the user regarding requirements or features so there is a record throughout the project. This is mandatory whenever the project is a "system" or is explicitly stated to be a system. Add this rule to the Antigravity instructions.
* **Implementation**:
  * Created `decisions.md` in workspace root indexing all past user decisions (UD-001 through UD-016).
  * Added mandatory rule to `AGENTS.md`, `GEMINI.md`, and `CLAUDE.md`.
* **Status**: Approved & Codified.



---

### UD-017: Frontend Performance Optimization, App.jsx Showcase Cleanup & VAT Math
* **Date**: 2026-11-07
* **Area**: Frontend Architecture, Performance & Pricing Calculations
* **Context**: A multi-skill audit identified three high-yield opportunities:
  1. `Settings.jsx` live receipt preview and `formatters.js:calculateVat` were calculating sample tax as tax-exclusive, diverging from the Philippine BIR 12% VAT-inclusive standard (UD-001).
  2. `App.jsx` contained 150+ lines of deprecated Phase 4 component showcase state and duplicated `<Suspense>` wrappers across each screen condition.
  3. `Customers.jsx` and `Staff.jsx` search inputs lacked non-blocking deferred rendering (`useDeferredValue`).
* **User Requirement**: Apply all 3 optimizations to harmonize math consistency, reduce bundle weight, and improve search responsiveness.
* **Implementation**:
  * Updated `formatters.js` and `Settings.jsx` to calculate VAT-inclusive breakdowns: $\text{VAT} = \text{Total} - (\text{Total} / 1.12)$.
  * Streamlined `App.jsx` from 321 lines down to 73 lines with a single, unified `<Suspense>` boundary around lazily-loaded backoffice modules, dropping bundle size from 241 kB to 222 kB and build time to 4.58s.
  * Added `useDeferredValue` in `Customers.jsx` and `Staff.jsx` for non-blocking live search filtering.
* **Status**: Approved & Implemented.



---

### UD-018: Screen State Persistence & Unauthenticated Route Protection
* **Date**: 2026-11-07
* **Area**: Navigation, Session Management & Authentication
* **Context**: When users refreshed the browser from any backoffice screen (e.g. Catalog, Dashboard, Inventory) or while logged out, the application invariably redirected to the POS terminal.
* **Root Causes**:
  1. `App.jsx` statically initialized `activeScreen` state to `'pos'` without reading from browser storage.
  2. `AuthContext.jsx` had a development auto-login fallback that automatically re-authenticated as Admin whenever `savedToken` was absent.
* **User Requirement**: Fix screen refresh behavior so logged-out users strictly remain on the Login screen, and authenticated staff stay on their exact active screen across browser refreshes.
* **Implementation**:
  * Persisted `activeScreen` in `localStorage` under `cc_active_screen`.
  * Removed the auto-login fallback in `AuthContext.jsx`; if no token exists, `user` resolves to `null`.
  * Guarded unauthenticated routing in `App.jsx`: if `!user && !loading`, strictly render the `Login` view.
* **Status**: Approved & Implemented.



---

### UD-019: Configurable Discount Tiers & Checkout QR Photo with Counter Zoom Display
* **Date**: 2026-11-07
* **Area**: Store Configuration, Cashier Terminal & Digital Wallet Checkout
* **Context**:
  1. POS cart discount percentages were hardcoded to `[0%, 5%, 10%, 15%, 20%]`, preventing store owners from offering customized or named discount categories.
  2. Cashiers tendering digital wallet payments (GCash / Maya) only saw a generic placeholder without the store's official merchant QR code.
* **User Decisions (/grill-me Alignment)**:
  1. **Discount Configuration**: Flexible Named Discount Tiers (e.g. "None 0%", "Promo 5%", "Regular 10%", "Staff 15%", "Senior/PWD 20%") plus an optional Custom % input field on the register.
  2. **QR Payment Display**: Official merchant QR photo uploaded by Admin in Store Configuration, displayed centered in `PaymentModal.jsx` with a 1-click "Zoom / Fullscreen Counter Display" popup so counter customers can easily scan it with their phone.
* **Implementation**:
  * **Database Migration**: Added `003_discount_tiers_and_qr_code.sql` adding `discount_tiers JSONB` and `qr_image_url TEXT` to `store_settings`.
  * **Backend**: Updated `settings.controller.js` to persist and return `discount_tiers` and `qr_image_url`.
  * **Store Settings (`Settings.jsx`)**: Added interactive tier management (add, edit, remove) and `ImageDropzone` upload with client-side canvas compression for the payment QR code.
  * **POS Terminal (`POS.jsx`)**: Dynamically loads configured discount tiers from store settings, renders 1-touch discount pills with labels, and provides an expandable "Custom %" numerical input.
  * **Payment Modal (`PaymentModal.jsx`)**: Renders the uploaded merchant QR code when tender is QR Wallet, along with a "Zoom / Fullscreen Counter Display" modal presenting the large QR code and amount due for counter customers.
* **Status**: Approved & Implemented.



---

### UD-020: Debit / Credit Payment Method "Coming Soon" Guard
* **Date**: 2026-11-07
* **Area**: Cashier Checkout UX & Payment Tender
* **Context**: External card POS terminals (BDO / Maya / Maya Terminal) are not yet integrated into the system hardware layer.
* **User Decision**: Visually disable the "Debit / Credit" tender button in the Payment Modal with a subtle "Coming Soon" badge so cashiers cannot select it, while keeping Cash and QR Wallet fully functional.
* **Implementation**:
  * In [`PaymentModal.jsx`](frontend/src/components/modals/PaymentModal.jsx), added `disabled`, `cursor-not-allowed`, and a top-right `Coming Soon` badge (`bg-amber-100 text-amber-800 border-amber-300`).
* **Status**: Approved & Implemented.


---

### UD-021: Tactile UI Motion, Touch Ergonomics & Symmetric Exit Animations
* **Date**: 2026-11-07
* **Area**: UI Motion, Tactile Ergonomics, Transitions
* **Context**: UI modal and drawer dismissals were previously abrupt (teleporting instantly without exit transitions), toasts popped away suddenly, dropdown kebab menus lacked directional scale anchoring, and POS counter touch controls lacked tactile physical press feedback.
* **User Decision**: Implement a complete, zero-dependency, hardware-accelerated UI motion system focusing on tactile counter feedback, symmetric enter/exit transitions for all overlay primitives, and subtle delight micro-interactions.
* **Implementation**:
  * **Symmetric Drawer Exit Transition (`Drawer.jsx`)**: Implemented dual-phase lifecycle state (`isRendered`, `isVisible`) so that when closed, the dark backdrop fades out and the drawer smoothly slides rightwards (`translate-x-full`) over 200ms before unmounting.
  * **Symmetric Modal Exit Transition (`Modal.jsx`)**: Backdrops fade out and modal cards scale down (`scale-95 opacity-0`) over 150ms before unmounting.
  * **Graceful Toast Dismissal (`ToastContext.jsx`)**: Toasts smoothly translate upward and fade out (`opacity-0 -translate-y-2 scale-95`) over 180ms before removal.
  * **Directional Dropdown Origin (`KebabMenu.jsx`)**: Added `active:scale-95` to trigger buttons and anchored popup menu scaling (`origin-top-left` / `origin-top-right`).
  * **Optimized Sidebar Transition (`AppShell.jsx`)**: Replaced expensive `transition-all` on the persistent sidebar `<aside>` with targeted `transition-[width] duration-200 ease-out`.
  * **Tactile POS Touch Ergonomics (`POS.jsx`, `PaymentModal.jsx`)**:
    * Added `touch-manipulation` and `active:scale-[0.98]` to product catalog cards to eliminate the 300ms mobile/tablet tap delay.
    * Added `active:scale-90` tactile spring feedback to cart quantity stepper buttons (`+` and `-`).
    * Added `animate-in fade-in slide-in-from-right-2 duration-150` for cart line item additions.
    * Added `active:scale-95 select-none` to cash quick bill buttons (`Exact`, `₱100`, `₱200`, `₱500`, `₱1,000`).
  * **Smooth Revenue Chart Pacing (`Dashboard.jsx`)**: Isolated bar chart transitions to `transition-[height] duration-500 ease-out`.
  * **Order Completion Delight Checkmark (`ReceiptModal.jsx`)**: Added an energetic pop (`animate-in zoom-in-75 duration-300 ease-out`) to the success confirmation badge.
* **Status**: Approved & Implemented.

---

### UD-022: Authenticated Screen Persistence, Strict Sign-Out & Direct POS Log Out
* **Date**: 2026-11-07
* **Area**: Session UX, Navigation Routing & POS Terminal Ergonomics
* **Context**:
  1. Authenticated users needed assurance that refreshing the browser retains whatever page they are actively viewing (e.g., Inventory, Catalog, Sales, Dashboard, Settings, or POS).
  2. Previously, clicking "Logout" in `AppShell` only set `activeScreen` to `'login'` without terminating the JWT auth session, allowing subsequent browser refreshes to accidentally drop back into the POS terminal.
  3. Cashiers working at the Front-of-House POS register terminal had no direct sign-out option in `PosShell`, requiring them to first open Backoffice to log out.
* **User Decisions (/grill-me Alignment via `ask_question`)**:
  1. **Exact Current Page on Refresh**: Preserve whatever page the user is currently viewing across all browser refreshes when a valid session exists.
  2. **Complete Sign Out**: Clicking Logout invalidates the token, clears stored screen memory, and strictly keeps the user on the Login screen even across page refreshes until they sign in again.
  3. **Direct POS Log Out**: Add an explicit, 1-tap "Log Out" button in the POS register header next to the Cashier profile.
* **Implementation**:
  * **App Session Routing (`App.jsx`)**: Synchronously inspects `copper_crema_token` and `copper_crema_user` upon initial state initialization. If unauthenticated, `activeScreen` strictly resolves to `'login'`. If authenticated, restores the user's exact `cc_active_screen` from `localStorage`.
  * **Unified Logout Handler (`App.jsx` & `AppShell.jsx`)**: Updated `handleNavigate` so both `'logout'` and `'login'` targets explicitly invoke `logout()` from `AuthContext`, purge `cc_active_screen`, and reset view state.
  * **POS Terminal Sign Out (`PosShell.jsx` & `POS.jsx`)**: Added an explicit `onLogout` button in the top bar using the Tactile Soft UI palette, permitting front-line cashiers to log out directly in one click.
* **Status**: Approved & Implemented.

---

### UD-023: Mandatory Feature Requirements Documentation Sync
* **Date**: 2026-11-07
* **Area**: System Documentation & Project Governance
* **Context**: Feature code and implementation details must never drift from the PRD and requirements documentation located in `docs/features/`.
* **User Requirement**: Whenever code changes (new features, adjustments, enhancements, or bug fixes) are completed, the agent must update the documentation requirements and acceptance criteria of the feature it belongs to.
* **Implementation**:
  * Codified as **Rule 7** in [`AGENTS.md`](./AGENTS.md) and **Rule 4** in [`GEMINI.md`](./GEMINI.md).
  * Automatically audited and synchronized [`docs/features/01-auth-and-user-management/auth-and-user-management.md`](./docs/features/01-auth-and-user-management/auth-and-user-management.md) (`AC-06.5`, `AC-06.6`) and [`docs/features/04-pos-checkout-terminal/pos-checkout-terminal.md`](./docs/features/04-pos-checkout-terminal/pos-checkout-terminal.md) (`AC-01.5`, `AC-02.6`, `AC-03.6`, `AC-03.7`) to match recent production code.
* **Status**: Approved & Codified.


---

### UD-024: Mandatory Skill Installation Before Environment Setup for System Projects
* **Date**: 2026-11-07
* **Area**: Project Scaffolding & Agent Operating Rules
* **Context**: When bootstrapping a full-stack system project (POS, ERP, CRM, inventory, billing), agents previously proceeded straight to setting up Node.js runtimes, Docker containers, and database connections before installing agent skills, depriving the early design, architecture, and scaffolding phases of specialized skill guidance.
* **User Requirement**: Mandate a strict prerequisite "Phase 0" before any environment setup (Node.js/npm dependencies, Docker containers, databases) where the agent asks the user which skills to install for the system, installs them globally and to the workspace, and verifies them before touching environment infrastructure.
* **User Decision (via `ask_question`)**:
  1. **Dual Scope**: Apply this rule to both workspace project rules (`AGENTS.md`, `GEMINI.md`) and global machine-wide Antigravity rules (`~/.gemini/config/GEMINI.md`, `~/.gemini/config/AGENTS.md`, `~/GEMINI.md`).
  2. **Interactive Selection**: Proactively prompt/ask the user for the specific list of skills to install at the start of each new system project.
* **Implementation**:
  * Codified as **Rule 8** and added **Phase 0** to the delivery roadmap in [`AGENTS.md`](./AGENTS.md).
  * Codified as **Rule 5** in [`GEMINI.md`](./GEMINI.md).
  * Codified globally in [`C:\Users\ETI\.gemini\config\GEMINI.md`](file:///C:/Users/ETI/.gemini/config/GEMINI.md), [`C:\Users\ETI\.gemini\config\AGENTS.md`](file:///C:/Users/ETI/.gemini/config/AGENTS.md), and [`C:\Users\ETI\GEMINI.md`](file:///C:/Users/ETI/GEMINI.md).
* **Status**: Approved & Codified.

---

### UD-025: Multiple Merchant Payment QR Codes with Auto-Save & 1-Tap Checkout Provider Switching
* **Date**: 2026-11-09
* **Area**: Store Configuration, Cashier Terminal & Digital Wallet Checkout
* **Context**:
  1. Store owners previously could only upload a single static QR image without merchant or account details. Furthermore, uploads in Store Settings were not automatically saved to the database unless the user scrolled down and clicked the page-level "Save Settings" button, leading to missing QR codes at checkout.
  2. In Philippine cafe operations, merchants regularly offer multiple digital payment options (e.g. GCash, Maya, ShopeePay, Bank Transfer, QR Ph).
* **User Requirements & Decisions (via `ask_question`)**:
  1. **Multiple QR Codes**: The system must support uploading and managing multiple QR codes.
  2. **1-Tap Tab Switching at Checkout**: At POS checkout, render horizontal provider tabs (`[ GCash ]`, `[ Maya ]`, `[ QR Ph ]`) for instant 1-tap switching of QR codes.
  3. **Instant Auto-Save**: In Store Settings, adding or removing a QR code immediately saves to the PostgreSQL database (`store_settings.qr_codes`) so it is live at checkout instantly.
  4. **Full Account Details**: Each QR entry stores Provider Name, Account Name, Mobile/Account Number, and the QR photo.
* **Implementation**:
  * **Database**: Migration `004_multiple_qr_codes.sql` added `qr_codes JSONB DEFAULT '[]'::jsonb` to `store_settings`.
  * **Backend**: `settings.controller.js` accepts and persists `qr_codes` while maintaining backward compatibility with `qr_image_url`.
  * **Nginx Configuration**: Added `client_max_body_size 25M;` in `frontend/nginx.conf` so high-res image uploads are never blocked by 413 Entity Too Large.
  * **Store Settings (`Settings.jsx`)**: Added Multi-QR management card with instant auto-save, provider quick picker (`GCash`, `Maya`, `QR Ph`, `ShopeePay`, `Bank Transfer`), account name/number inputs, set default action, delete action, and live register preview.
  * **POS Terminal (`POS.jsx` & `PaymentModal.jsx`)**: Loads `qr_codes` on register launch and live-reloads on opening payment tender; renders 1-tap provider tabs; updates the customer counter zoom modal with the selected merchant QR and account details.
  * **Feature Docs Synchronized**: Updated [`docs/features/04-pos-checkout-terminal/pos-checkout-terminal.md`](./docs/features/04-pos-checkout-terminal/pos-checkout-terminal.md) (`AC-03.6`).
* **Status**: Approved & Implemented.

---

### UD-026: Resolution of Foreign Key Violation for QR Tender Code
* **Date**: 2026-11-09
* **Area**: POS Terminal, Orders API & Payment Database
* **Context**:
  * When tendering Digital Wallet / QR transactions in the POS Register, cashiers encountered the error toast: *"Checkout Failed: The referenced entity does not exist or cannot be modified."*
* **Root Cause**:
  * The frontend `PaymentModal.jsx` submitted `payment_method_code: 'QR'`, but the PostgreSQL reference table `payment_methods` only contained `'CASH'`, `'CARD'`, and `'DIGITAL_WALLET'`.
  * The foreign key constraint `orders_payment_method_code_fkey` rejected the checkout transaction with PostgreSQL error `23503` (`foreign_key_violation`).
* **Implementation**:
  * **Database**: Migration `005_add_qr_payment_method.sql` inserted `'QR'` into the `payment_methods` reference table.
  * **Backend Normalization**: Updated `orders.controller.js` to normalize and accept both `'QR'` and `'DIGITAL_WALLET'`.
  * **Detailed Error Messaging**: Updated `error.js` to return `err.detail` for `23503` violations, ensuring transparent debugging.
* **Status**: Approved & Implemented.

---

### UD-027: Documentation Reconciliation & Feature Alignment with Production Codebase
* **Date**: 2026-11-09
* **Area**: Documentation Governance, Feature Alignment & Architecture Reconciliation
* **Context**:
  * A full architectural gap analysis of the Copper Crema Coffee POS application revealed substantial drift between the production implementation (PostgreSQL schemas, Express REST controllers, React 18 client views) and the specifications in `docs/features/`.
  * Discrepancies included:
    1. Schema design: Single `name VARCHAR(150)` in `users` and `customers` vs. separate `first_name`, `middle_name`, `last_name`, `gender_code`, and `date_of_birth` in docs.
    2. Inventory tracking: Direct `products.stock_quantity` ledger column vs. separate `INVENTORY` table in docs.
    3. Tax math: Philippine 12% BIR-inclusive statutory VAT model vs. tax-exclusive model in docs.
    4. Password recovery: Admin-assisted staff password resets and demo helper modals vs. SMTP email OTP workflow with uncommitted tables.
    5. Barcode scanning: Full scanner listener requirements in docs vs. touch grid and fast SKU search in code.
    6. Dashboard: Missing Category Sales Share Pie Chart in code; dynamic multi-timeframe pacing in code not documented.
    7. Missing Module: Store Settings and Multi-Merchant QR Management had no dedicated PRD in `docs/features/`.
* **User Decisions (Settled via `ask_question`)**:
  1. **Align Documentation to Production Code**: Update `docs/features/` (Modules 01–09) to match the working production application (single `name` attributes, 12% statutory BIR-inclusive VAT, direct product stock tracking, admin-assisted password resets, and multi-timeframe dashboard pacing).
  2. **Author Module 10 Specification**: Create `docs/features/10-store-settings-and-configuration/store-settings-and-configuration.md` to formally document Store Identity, VAT configuration, Discount Tiers Management, Multi-Merchant QR Code auto-save, and 80mm/58mm thermal paper roll sizing.
  3. **Standardize on Fast Search & Touch Grid (Deprecate Barcode Requirements)**: Remove barcode scanner hardware hook requirements and `barcode` column from `docs/features/` (Modules 02 and 04), standardizing on touch grid catalog navigation and fast SKU/name search. Update the POS search placeholder accordingly.
  4. **Implement Category Sales Share Pie Chart in Dashboard**: Retain the Category Sales Share requirement in Module 06 documentation and schedule implementing the category sales aggregation API (`getDashboardStats`) and a tactile visual chart component in `Dashboard.jsx`.
* **Status**: Approved & Adopted.







