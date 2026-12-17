# Copper Crema POS — Prototype Review Log

Running changelog of UI decisions made on the clickable prototype (Claude artifact: `https://claude.ai/artifact/CXnaevibUUof1Xop4egufm`), reviewed against `brand.md`, `docs/design/design-system.md`, and `docs/design/design.md`. Each round is logged so decisions carry forward into the real React/Express build instead of living only in chat history.

Status key: ✅ decided & applied in prototype · 🔄 applied, open for next review · ⏳ not yet started

---

## Round 1 — Initial Build
- ✅ Built all 10 screens (Login, Dashboard, Catalog, Inventory, Suppliers & POs, POS Terminal, Sales History, Customers, Staff, Settings) per the "All 9 modules" scope decision.

## Round 2 — CRUD, Icons, Stock Visibility, Required Fields
- ✅ **Slide-in drawers for CRUD.** All create/edit forms (Add/Edit Product & Category, Edit Stock, Add Customer, Create PO, Receive Shipment, Add Supplier, Add/Edit Staff) moved from centered modals to right-side drawers. Payment, Receipt, and void/confirm dialogs intentionally stay centered (not CRUD).
- ✅ **Inventory wording.** "Adjust" renamed to **"Edit"** (button label + drawer title "Edit Stock") — rejected "Restock" as too narrow since the same action also covers DAMAGE/EXPIRED/AUDIT_CORRECTION.
- ✅ **Flat icon system.** All emoji replaced with hand-drawn flat SVG line icons (nav, cart, tender/payment, success/warning, print, kebab). See design-system.md §6.
- ✅ **Drag-and-drop image upload.** Catalog → Add Product's "Image URL" field replaced with a dropzone (drag/drop or click-to-browse, client-side preview via FileReader). See design-system.md §5.10.
- ✅ **Coffee-bean placeholder.** One consistent flat coffee-bean glyph used for all POS product cards and Catalog thumbnails that have no uploaded photo, instead of mixed emoji.
- ✅ **Stock visibility in POS.** Added an in-stock/low-stock/out-of-stock count strip under the category pills, plus the numeric stock quantity directly on each product card.
- ✅ **Red-asterisk required fields.** Applied to every required field label across every form in the app. See design-system.md §5.9.
- ✅ **Real logo + collapsible sidebar.** Placeholder "CC" text/dot mark replaced everywhere with the actual `copper-crema-icon.svg` brand asset; left admin nav made collapsible.

## Round 3 — Row Actions, Navigation Control, Currency
- ✅ **Kebab action menu.** Per-row "Edit" buttons in Catalog (Products), Inventory (Current Stock), and Staff (Accounts) replaced with a hover-highlighted ⋮ kebab button opening a dropdown (Edit + Duplicate/Deactivate/Reset Password/View History/Delete, as applicable). See design-system.md §5.7.
  - 🔄 Not yet extended to Sales History ("View"), Suppliers (PO actions), or Customers (profile row) — those kept their existing single-action buttons since they weren't literal "Edit" buttons. Flag for next review if the same ⋮ pattern should be made universal across *every* listing.
- ✅ **Sidebar toggle control.** Chevron-arrow collapse button (bottom of nav) replaced with a flat hamburger icon placed inline next to the "Copper Crema / Coffee & Roastery" wordmark. See design-system.md §5.8.
- ✅ **Currency switched to Philippine Peso (₱).** Every `$` in the app (Dashboard KPIs & leaderboard, Catalog cost/price, Catalog loss-warning banner, POS cart/payment/receipt, Sales History totals & order drawer, Customers lifetime spend & order history, Suppliers PO/line-item costs, Settings receipt preview) now renders as `₱`. See design-system.md §7.
- ✅ **POS quick denomination bills finalized at ₱100 / ₱200 / ₱500 / ₱1,000** (plus "Exact") — matches real PHP bill denominations, replacing the earlier placeholder USD-scale values ($50/$100, then a temporary ₱20/₱50/₱100 pass).

## Sanity Checks / Validation Rules Carried Into Docs
Documented in `docs/design/design-system.md` §8 and cross-referenced to `CLAUDE.md`:
- Selling price < cost price → inline loss warning + explicit acknowledgment checkbox before save (Catalog).
- Stock deductions require Movement Type + Quantity + Notes/Reason ≥ 5 characters (Inventory Edit Stock), backing the immutable `stock_movements` ledger.
- No-negative-inventory rule reiterated against the Edit Stock drawer.
- Password policy (≥8 chars, letters + numbers) reiterated against Staff/Login forms.
- Payment "Complete Sale" gated on Amount Tendered ≥ Payable Balance.
- Order Void: Admin-only, requires a typed reason, matching the `CANCELLED` / `SALE_RETURN` audit trail.

## Open Items for Next Review
- ⏳ Confirm actual Philippine VAT treatment/rate for POS (prototype still shows a flat "Tax (10%)" placeholder — see design-system.md §7 note).
- ⏳ Decide whether the kebab-menu pattern should replace the remaining single-action buttons in Sales History, Suppliers, and Customers for consistency.
- ⏳ Decide on real peso-scale pricing for the demo catalog (current item prices, e.g. ₱18.00 for a 250g bean bag, were only currency-relabeled from the original USD figures, not re-priced to realistic PHP retail amounts).
