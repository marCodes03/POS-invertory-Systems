# Copper Crema Coffee — Design System Specification

## 1. System Overview & Philosophy
The **Copper Crema Coffee Design System** establishes a cohesive visual language and component architecture for the café's Point of Sale (POS) and Inventory Management System.

### Core Design Pillars
1. **Speed & Ergonomics:** Touch-optimized tap targets ($\ge 44\text{px}$), high visual affordance, and keyboard-first shortcuts for high-velocity rush-hour ordering.
2. **Artisanal Modernity:** Combines the warmth of a third-wave specialty roastery (roasted bean browns and metallic copper crema) with the crisp operational precision of deep craft teal and dark slate.
3. **Cognitive Clarity:** Strict information hierarchy; high-contrast numbers for prices, stock counts, and financial totals to prevent cashier errors.
4. **Inclusive Accessibility:** Meets WCAG 2.1 AA standards for text contrast ratios on both light canvas and dark navigation elements.

---

## 2. Color Palette & Design Tokens

```mermaid
flowchart LR
    subgraph BrandColors["Core Brand Accents"]
        Copper["Copper Crema (#D97706)"]
        Teal["Craft Teal (#0F766E)"]
        Bean["Roasted Bean (#4A2E18)"]
    end
    subgraph Neutrals["Structural Neutrals"]
        Slate["Matte Slate (#111827)"]
        OffWhite["Warm Canvas (#FAF7F2)"]
        White["Card Surface (#FFFFFF)"]
    end
```

### 2.1 Color Tokens Table

| Token Name | Hex Code | Tailwind Class | Role & Usage |
| :--- | :--- | :--- | :--- |
| **`color-brand-copper`** | `#D97706` | `bg-amber-600` / `text-amber-600` | Primary brand accent, "Proceed to Checkout" CTA button, crema swirls. |
| **`color-brand-copper-dark`** | `#B45309` | `bg-amber-700` | Hover state for copper buttons, active button press. |
| **`color-brand-copper-light`** | `#FEF3C7` | `bg-amber-50` / `text-amber-800` | Low-stock badges, selected item row highlights, warning banners. |
| **`color-brand-teal`** | `#0F766E` | `bg-teal-700` / `text-teal-700` | Secondary brand focus, in-stock badges, active category tabs, prices. |
| **`color-brand-teal-dark`** | `#0D5C75` | `bg-teal-800` | Navigation icons, active tab underlines. |
| **`color-brand-teal-light`** | `#F0FDFA` | `bg-teal-50` / `text-teal-800` | In-stock pill backgrounds, subtle table headers. |
| **`color-brand-bean`** | `#4A2E18` | `#4A2E18` | Central coffee bean color, dark roast badges, roasted origin tags. |
| **`color-neutral-dark`** | `#111827` | `bg-gray-900` / `text-gray-900` | Top navigation app bar, primary headings, dark dialog titles. |
| **`color-neutral-surface`** | `#1F2937` | `bg-gray-800` | Sub-navigation bars, search bar backgrounds on dark headers. |
| **`color-canvas`** | `#FAF8F5` | `bg-stone-50` | Primary app canvas background; soft on the eyes during long shifts. |
| **`color-surface`** | `#FFFFFF` | `bg-white` | Product cards, checkout cart panel, modal dialogs, dropdowns. |
| **`color-border`** | `#E7E5E4` | `border-stone-200` | Subtle hairline dividers, card borders, table row borders. |
| **`color-border-focus`** | `#0F766E` | `focus:border-teal-600` | Keyboard focus ring on inputs, active card selection. |

### 2.2 Semantic Feedback Colors

| State | Hex Code | Background Pill | Text Pill | Icon / Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Success / Completed** | `#059669` | `bg-emerald-50` | `text-emerald-700` | In-stock status, payment completed, order success. |
| **Warning / Low Stock** | `#D97706` | `bg-amber-50` | `text-amber-700` | Low-stock alert, price override warning. |
| **Danger / Out of Stock** | `#DC2626` | `bg-rose-50` | `text-rose-700` | Out of stock, cancelled order, delete confirmation. |
| **Info / Pending** | `#0D5C75` | `bg-cyan-50` | `text-cyan-700` | Pending delivery, guest member notice. |

---

## 3. Typography & Numerical Formatting

### 3.1 Font Families
- **Display & UI Body:** `Inter`, `Geist Sans`, or system `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.
- **Financial Figures & Tabular Numbers:** `Geist Mono`, `Roboto Mono`, or `'SF Mono', monospace` (forces tabular figures with equal digit widths so prices align vertically).
- **Thermal Receipts:** `'Courier New', Courier, monospace` (standard 80mm/58mm ESC/POS hardware font).

### 3.2 Type Hierarchy

| Level | Size | Weight | Line Height | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Display H1** | `28px` (`1.75rem`) | Bold (`700`) | `1.2` | Main page titles (e.g., "Dashboard", "POS Terminal"). |
| **Section H2** | `20px` (`1.25rem`) | SemiBold (`600`) | `1.3` | Card section titles, modal headers, order summary header. |
| **Subsection H3** | `16px` (`1.0rem`) | SemiBold (`600`) | `1.4` | Product card titles, table column headers. |
| **Body (Base)** | `14px` (`0.875rem`) | Regular (`400`) | `1.5` | Standard form labels, descriptions, table cell data. |
| **Body Small** | `12px` (`0.75rem`) | Medium (`500`) | `1.4` | Status badges, category tags, timestamp subtitles. |
| **Price / Key Metric** | `22px` - `32px` | Bold (`700` / `800`) | `1.1` | Cart Total Amount, KPI metric numbers (Monospace). |

---

## 4. Elevation, Radii & Hairline Borders

### 4.1 Border Radius Tokens
- **`rounded-sm` (4px):** Checkboxes, small inline badges, quantity steppers.
- **`rounded-md` (8px):** Form inputs, buttons, table cell wrappers.
- **`rounded-lg` (12px):** Product cards, checkout cart container, modal dialog sheets.
- **`rounded-full` (9999px):** Category filter pills, avatar icons, notification counter badges.

### 4.2 Elevation & Shadow Hierarchy
- **Flat (`border` only):** Hairline `1px solid #E7E5E4` (Stone 200). Default for clean enterprise tables and form inputs.
- **Card Elevation (`shadow-sm`):** `0 1px 3px rgba(0,0,0,0.06)`. Applied to resting product cards and summary cards.
- **Interactive Hover (`shadow-md`):** `0 4px 6px -1px rgba(0,0,0,0.1)`. Applied when hovering over product cards or buttons.
- **Modal Overlay (`shadow-xl`):** `0 20px 25px -5px rgba(0,0,0,0.2)`. Applied to payment modals, customer popups, and drawer sheets.

---

## 5. UI Component Library Specifications

### 5.1 Buttons

```html
<!-- Primary Action (Copper Crema CTA) -->
<button class="bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-semibold px-4 py-2.5 rounded-lg shadow-sm transition-all focus:ring-2 focus:ring-amber-500 focus:outline-none">
  Proceed to Checkout
</button>

<!-- Secondary Action (Craft Teal) -->
<button class="bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white font-medium px-4 py-2 rounded-lg transition-all">
  Receive Shipment
</button>

<!-- Outline / Subtle Action -->
<button class="border border-stone-300 hover:bg-stone-100 text-stone-700 font-medium px-3.5 py-2 rounded-lg transition-all">
  Reprint Receipt
</button>

<!-- Destructive Action -->
<button class="bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium px-3.5 py-2 rounded-lg transition-all">
  Void Order
</button>
```

### 5.2 Form Inputs & Controls
- **Height & Touch Target:** Minimum `42px` height, `14px` internal padding.
- **Border & Background:** `bg-white border border-stone-300 rounded-lg text-stone-900 placeholder-stone-400`.
- **Focus State:** `ring-2 ring-teal-600 border-teal-600 outline-none`.
- **Password Input with Eye Toggle:**
  ```html
  <div class="relative">
    <input type="password" id="pwd" class="w-full pl-3.5 pr-10 py-2.5 border border-stone-300 rounded-lg focus:ring-2 focus:ring-teal-600" />
    <button type="button" class="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700">
      <EyeIcon class="w-5 h-5" />
    </button>
  </div>
  ```

### 5.3 Product Card (POS Grid)
- **Dimensions:** Responsive grid (min-width `180px`, max-width `240px`).
- **Structure:**
  - Thumbnail image or placeholder with warm cream background (`bg-stone-100`).
  - Category pill badge at top-right.
  - Product Name (truncate at 2 lines, `font-semibold text-stone-900`).
  - Bottom row: **Price** in bold Craft Teal (`text-teal-700 font-mono font-bold`) and **Stock Status Badge**.
  - Tap animation: `active:scale-[0.98] transition-transform duration-75`.

### 5.4 POS Active Cart & Sidebar
- **Width:** Fixed `380px` to `420px` right-side drawer/dock.
- **Cart Line Items:**
  - Product title and unit price.
  - Compact quantity stepper: `[-] {quantity} [+]`.
  - Line total formatted as monospace currency (`₱11.00`).
  - Trash icon button (`text-stone-400 hover:text-rose-600`).
- **Sticky Bottom Summary:**
  - Subtotal, Tax (10%), and Discount line items.
  - Large Final Total: `text-2xl font-mono font-extrabold text-stone-900`.
  - Full-width Copper CTA Button: `"Proceed to Payment"`.

### 5.6 Slide-In Drawers (CRUD Create / Edit)
All **create** and **edit** forms (Add/Edit Product, Add/Edit Category, Edit Stock, Add Customer, Create Purchase Order, Receive Shipment, Add Supplier, Add/Edit Staff) render as a **right-side slide-in drawer**, not a centered modal. Read-only confirmation/transaction dialogs (Payment, Receipt, void/confirm prompts) stay as centered modals, since they are not record-editing forms.
- **Anatomy:** `drawer-overlay` (dims the page, `rgba(17,24,39,.4–.45)`, click-to-dismiss) + `drawer` panel (`position:fixed; top:0; right:0; bottom:0;` width `400–480px`, `box-shadow:-10px 0 30px rgba(0,0,0,.12)`).
- **Structure:** `drawer-head` (title + ✕ icon-button, flex-shrink:0) → scrollable `drawer-body` (form fields) → sticky `drawer-actions` footer (Cancel / Save, right-aligned, flex-shrink:0).
- **Rationale:** keeps the underlying list visible for context and lets Staff cancel without losing their place in a long table, which a full-screen or centered modal does not afford.

### 5.7 Row Actions — Kebab Menu
Per-row table actions (Edit, and related record-level actions) are exposed through a **kebab button** (⋮, vertical ellipsis, 16×16 flat SVG) rather than a standalone "Edit" button, so a row can carry more than one action without crowding the table.
- **Trigger:** `kebab-btn` — 32×32px hit target, transparent, `color:#9CA3AF`; on hover, `background:#F1F0EF; color:#374151` (clear hover affordance).
- **Menu:** `kebab-menu` — absolutely positioned under the trigger, white surface, `border-radius:9px`, `box-shadow:0 10px 26px rgba(0,0,0,.14)`, min-width `~170–184px`.
- **Items:** `kebab-item` rows (14px flat icon + label), hover `background:#FAFAF9`; a `kebab-sep` hairline separates destructive items; destructive items use `.danger` (`color:#DC2626`).
- **Applied to:** Catalog → Products table (Edit Product, Duplicate, Deactivate, Delete), Inventory → Current Stock table (Edit Stock, View Movement History, Print Shelf Label), Staff → Accounts table (Edit Account, Reset Password, Deactivate).
- **State model:** one `openKebab` id per screen (only one menu open at a time); selecting "Edit…" closes the menu and opens the relevant drawer (§5.6).

### 5.8 Collapsible Sidebar & Hamburger Toggle
The left admin navigation (Dashboard, Catalog, Inventory, Suppliers, POS, Sales History, Customers, Staff, Settings) is collapsible to an icon-only rail.
- **Toggle control:** a flat hamburger icon (☰, three horizontal strokes, 18×18 SVG) sits inline next to the "Copper Crema / Coffee & Roastery" wordmark in the sidebar header — **not** a chevron arrow, and not pinned to the bottom of the nav. This keeps the control visually anchored to the brand mark it affects.
- **Expanded state:** full `230px` rail with icon + label nav links.
- **Collapsed state:** `64px` icon-only rail; labels and the nav-group headers are hidden (`display:none`); the brand row centers the logo mark with the hamburger button beneath it so the sidebar can always be re-expanded.
- **Brand mark:** the real product SVG asset (`docs/assets/copper-crema-icon.svg`, served as `/_blob/…` in the prototype) — never a text/initials placeholder.

### 5.9 Required Field Indicator
Every required form field label carries a red asterisk directly after the label text: `<label>Field Name<span class="req">*</span></label>`, token `color-danger (#DC2626)`. Optional fields are left unmarked (and may be explicitly labeled "(optional)" where helpful, e.g. Barcode, Middle Name, Contact Person). This applies uniformly across every drawer/form in the system (Catalog, Inventory, Suppliers, Staff, Customers, Settings, Login).

### 5.10 Drag-and-Drop Image Upload
Catalog → Add/Edit Product replaces the plain "Image URL" text field with a **dropzone**:
- Dashed-border drop target (`border:2px dashed`) with an upload-cloud icon, helper copy ("Drag & drop an image here, or click to browse"), and a transparent full-cover `<input type="file">` for click-to-browse.
- **Drag feedback:** a `.dragging` state (copper border + copper-light fill) on `dragenter`/`dragover`.
- **Upload behavior:** the dropped/selected file is read client-side (`FileReader.readAsDataURL`) and immediately swapped for a live thumbnail preview + filename + remove (✕) button — the image "uploads itself" with no separate submit step, matching the stated UX goal. In production this client-side read is replaced by an actual upload to object storage, with the dropzone preview wired to the returned asset URL.

### 5.5 Thermal Receipt Styling (`@media print`)
```css
@media print {
  body * { visibility: hidden; }
  #printable-receipt, #printable-receipt * { visibility: visible; }
  #printable-receipt {
    position: absolute;
    left: 0;
    top: 0;
    width: 80mm;
    margin: 0;
    padding: 2mm 4mm;
    font-family: 'Courier New', monospace;
    font-size: 12px;
    line-height: 1.25;
    color: #000;
    background: #fff;
  }
}
```

---

## 6. Iconography & Brand Asset Mapping
- **App Bar Logo:** `docs/assets/copper-crema-logo.svg` (Horizontal vector lockup).
- **Favicon & Mobile Handhelds / Sidebar Brand Mark:** `docs/assets/copper-crema-icon.svg` (Circular cup + brown coffee bean emblem). This is the asset used everywhere the sidebar/topbar previously showed a placeholder "CC" text mark.
- **Thermal Receipt Seal:** `docs/assets/copper-crema-badge.svg` (Circular stamp).
- **Icon Set:** Lucide React (feather-style clean icons matching the 1.5px stroke weight) in the React build; in the prototype these are authored as **hand-drawn inline flat SVGs** (`viewBox="0 0 24 24"`, `fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`) so every nav icon, action icon, and status icon is a single-color line glyph — no emoji anywhere in the UI (nav links, cart controls, tender/payment icons, success/warning banners, print/reprint, kebab items).
- **Product Image Placeholder:** when a product has no uploaded photo, the UI shows one consistent **flat coffee-bean glyph** (`fill="currentColor"` filled path) instead of varied emoji — used for both the POS product-grid cards and the Catalog product-table thumbnails, so the placeholder reads as intentional brand iconography rather than a missing-image state.

---

## 7. Currency & Localization
- **Currency:** Philippine Peso (₱), **not** USD. Every price, cost, total, and monetary KPI in the system — product cost/selling price, cart subtotal/tax/total, payment screen, receipts, dashboard revenue figures, customer lifetime spend, supplier/PO costs — is formatted as `₱#,##0.00` (peso sign, thousands separator, 2 decimals), e.g. `₱1,482.50`.
- **POS Quick Denomination Bills:** the cashier payment screen's "exact tender" shortcuts reflect real Philippine Peso bill denominations: **₱100, ₱200, ₱500, ₱1,000** (plus an "Exact" button). These intentionally match actual PHP currency notes in circulation rather than arbitrary round numbers.
- **Tax:** retains the prototype's flat 10% VAT-style line item (`Tax (10%)`) — confirm against actual Philippine VAT treatment (12% standard VAT, with POS-specific rules) before this becomes the production default.

## 8. Sanity Checks & Field Validation
Validation and guardrail rules surfaced directly in the UI, to be mirrored by backend validation per `CLAUDE.md` §2 (RBAC/auth) and §1.2 (ACID stock rules):
- **Required fields:** every field marked with the red asterisk (§5.9) must be non-empty before Save is enabled/accepted.
- **Selling price vs. cost price:** Catalog → Add/Edit Product shows an inline amber warning banner when Selling Price < Cost Price ("This product will sell at a loss"), with an explicit "I understand and wish to proceed" acknowledgment checkbox required before saving at a loss.
- **Stock deductions require a reason:** Inventory → Edit Stock requires Movement Type, Quantity, and a Notes/Reason of at least 5 characters for any deduction (DAMAGE, EXPIRED, AUDIT_CORRECTION downward adjustments), per the immutable movement-ledger requirement in `CLAUDE.md` §1.2.
- **No negative inventory:** physical stock cannot drop below zero (`CLAUDE.md` §1.2, "No Negative Inventory Rule") — the Edit Stock drawer should block/clamp a deduction that would take `quantity_on_hand` below 0.
- **Password policy:** minimum 8 characters, letters **and** numbers (Staff → Add/Edit Staff "Initial Password" field; Login reset-password flow), matching `CLAUDE.md` §2.
- **Payment completion gate:** POS "Complete Sale & Print" stays disabled until Amount Tendered ≥ Payable Balance; change due is computed and shown live.
- **Void authorization:** Order Void is Admin-only and requires a typed reason before the void is confirmed (Sales History → Void Order), matching the `CANCELLED` + `SALE_RETURN` audit trail in `CLAUDE.md` §1.2.

> **Status:** this section reflects the prototype reviewed through 2026-11-06. Denominations are now finalized at ₱100 / ₱200 / ₱500 / ₱1,000 pending the next review pass — see `docs/design/prototype-review-log.md` for the running changelog of what's been decided vs. still open.
