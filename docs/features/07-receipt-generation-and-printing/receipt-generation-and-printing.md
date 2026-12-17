# Module 7: Receipt Generation & Printing

## 1. Module Overview
This module transforms completed sales into cleanly formatted thermal receipts designed for standard 80mm and 58mm ESC/POS printers at **Copper Crema Coffee**. It adheres to Philippine Bureau of Internal Revenue (BIR) statutory receipt standards, itemizing VAT-exempt and 12% VAT-included amounts. It leverages native browser print stylesheets (`@media print`) so physical thermal printers and PDF exports work without proprietary drivers.

---

## 2. Database Schema Architecture

```mermaid
erDiagram
    STORE_SETTINGS {
        int id PK "CHECK (id = 1)"
        string store_name "Copper Crema Coffee & Roastery"
        text address "Branch address"
        string phone "Store contact phone"
        numeric tax_rate_pct "Statutory VAT rate (12.00)"
        text receipt_header "Top banner"
        text receipt_footer "Appreciation message"
        jsonb discount_tiers "Configured discount tiers"
        jsonb qr_codes "Multi-merchant payment QRs"
        timestamp updated_at
    }

    ORDERS ||--o| STORE_SETTINGS : "populates receipt header with"
```

---

## 3. Features & Capabilities Breakdown

1. **Standardized ESC/POS Thermal Layout (80mm / 58mm):** CSS print styles (`@media print` in `index.css`) isolate `#printable-receipt` on 80mm or 58mm rolls, hiding backgrounds, sidebars, and dialog chrome (ADR-011).
2. **Dynamic Header & Metadata:** Displays store name ("Copper Crema Coffee & Roastery"), address, phone number, order number, transaction timestamp, and serving cashier's name.
3. **Itemized Purchase Table:** Lists Quantity, Product Title, Unit Price, and Line Total in tabular monospace typography.
4. **Philippine BIR Statutory Financial Breakdown:**
   - `Subtotal (VAT-Exempt)`
   - `Discount (if applied)`
   - `12% Statutory VAT (Included)`
   - `TOTAL TENDER DUE`
   - Payment Method (`CASH`, `QR`), Amount Tendered, and Change Due.
5. **Reprint / Duplicate Watermarking:** Whenever a receipt is reprinted from Sales History, it displays `*** REPRINT / DUPLICATE COPY ***`.

---

## 4. Thermal Receipt Visual Layout (Philippine BIR Model)

```
==================================================
           COPPER CREMA COFFEE & ROASTERY         
       124 Kalayaan Ave, Diliman, Quezon City     
                Tel: +63 2 8920 1234              
                 VAT REG TIN: 492-810-384         
==================================================
Receipt #: ORD-20261109-0001
Date     : 2026-11-09 14:32:10
Barista  : Maria Santos
Customer : Walk-In Customer
--------------------------------------------------
QTY  ITEM                      PRICE        TOTAL
--------------------------------------------------
 2   Spanish Latte 16oz       ₱175.00      ₱350.00
 1   Almond Croissant         ₱120.00      ₱120.00
 1   Cold Brew Reserve        ₱160.00      ₱160.00
--------------------------------------------------
Subtotal:                                  ₱630.00
Discount (0%):                              -₱0.00
12% Statutory VAT (Included):               ₱67.50
--------------------------------------------------
TOTAL AMOUNT DUE:                          ₱630.00
--------------------------------------------------
Payment Method: CASH
Amount Tendered:                         ₱1,000.00
Change Returned:                           ₱370.00
==================================================
     Salamat sa pagbisita! Thank you for          
       supporting local artisan coffee!           
==================================================
```

---

## 5. User Stories & Acceptance Criteria

### `US-RCPT-01`: Thermal Receipt Print Isolation (`@media print`)
- **User Story:**  
  *As a cashier, I want receipts to print cleanly on 80mm or 58mm thermal rolls without navigation bars or browser margins.*

- **Acceptance Criteria (`US-RCPT-01`):**
  - **AC-01.1:** Triggering print hides all page chrome and positions `#printable-receipt` with $0\text{mm}$ margins.
  - **AC-01.2:** Receipts itemize all items and statutory 12% VAT accurately.
