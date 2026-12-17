# Module 10: Store Settings & Configuration (Operations & Tender Management)

## 1. Module Overview
This module governs global store profile parameters, statutory tax configuration, thermal receipt templates, interactive discount tier structures, and multi-merchant payment QR code management. It acts as the operational control panel for store administrators, ensuring that Front-of-House (POS checkout register) and Backoffice financial ledgers remain synchronized with official business registration details, Bureau of Internal Revenue (BIR) statutory tax guidelines, and digital wallet payment providers (e.g., GCash, Maya, QR Ph, ShopeePay, Bank Transfer).

---

## 2. Database Schema Architecture

```mermaid
erDiagram
    STORE_SETTINGS {
        int id PK "CHECK (id = 1) - Singleton pattern"
        string store_name "e.g., 'Copper Crema Coffee & Roastery'"
        text address "Physical branch location"
        string phone "Branch contact telephone"
        numeric tax_rate_pct "Statutory VAT rate (default 12.00)"
        text receipt_header "Customized top banner for thermal receipts"
        text receipt_footer "Customized appreciation message and socials"
        jsonb discount_tiers "Array of configured discount objects [{id, label, percentage}]"
        text qr_image_url "Primary / legacy default merchant QR code image data"
        jsonb qr_codes "Array of multi-merchant QR profiles [{id, provider, account_name, account_number, image_url, is_default}]"
        timestamp updated_at
    }
```

---

## 3. Features & Capabilities Breakdown

1. **Store Identity & Location Management:** Admin interface to manage store name, physical address, and contact number, dynamically rendered across the app header, top navigation bars, and ESC/POS thermal receipts.
2. **Statutory Tax Configuration:** Manages the system-wide statutory VAT percentage (default `12.00%` per Philippine BIR standards), used to extract the embedded tax amount from retail transactions.
3. **Thermal Receipt Template Customization:**
   - Multi-line receipt header banner (e.g., Roastery & Espresso Bar branding).
   - Multi-line receipt footer note (e.g., barista greetings, social media tags, BIR registration notice).
   - Paper width selector (`80mm` standard roll vs. `58mm` compact roll) with live responsive receipt preview.
4. **Configurable POS Discount Tiers:**
   - Interactive management of named discount tiers (e.g., *"None 0%"*, *"Promo 5%"*, *"Regular 10%"*, *"Staff 15%"*, *"Senior / PWD 20%"*).
   - Instant synchronization with POS checkout register discount pills.
5. **Multi-Merchant Payment QR Code Gateway:**
   - Support for multiple digital payment providers (`GCash`, `Maya`, `QR Ph`, `ShopeePay`, `Bank Transfer`).
   - Stores Provider Name, Account Name, Mobile / Account Number, and high-resolution QR photo.
   - Client-side `<canvas>` image compression ensuring fast uploads and compact storage directly in PostgreSQL.
   - Set Default QR provider for register initialization.
   - Instant database auto-save: adding, updating, or deleting a QR code immediately commits to the database so counter registers update in real time.
6. **Role-Based Access Control (RBAC Guard):**
   - The Store Settings interface is strictly restricted to users with `ADMIN` privileges.
   - Non-admin cashiers navigating to `/settings` are blocked with an access-denied state.

---

## 4. User Stories & Acceptance Criteria

```mermaid
flowchart TD
    subgraph StoreConfigFlow["Store Configuration & Multi-QR Management"]
        AdminNav[Admin Navigates to Store Settings] --> CheckAdmin{Role == ADMIN?}
        CheckAdmin -- No --> BlockAccess["Render Access Denied Banner"]
        CheckAdmin -- Yes --> LoadCurrent["Load Current Settings from store_settings (id=1)"]
        LoadCurrent --> EditForms[Update Store Info, Tax %, or Receipt Templates]
        EditForms --> SaveSettingsBtn[Click 'Save Settings' -> PUT /api/v1/settings]
        
        LoadCurrent --> ManageQRs[Add / Remove Payment QR Code]
        ManageQRs --> DropImage[Upload QR Photo via ImageDropzone]
        DropImage --> CompressCanvas[Client Canvas Compression (Max 600x600)]
        CompressCanvas --> AutoSaveDB["Instant Auto-Save to DB (store_settings.qr_codes)"]
        AutoSaveDB --> ToastNotify["Success Toast: QR Live at POS Checkout"]
    end
```

---

### `US-SET-01`: Store Identity & Statutory Tax Configuration
- **User Story:**  
  *As a store administrator, I want to configure our store name, branch address, contact phone, and statutory VAT rate, so that receipts and checkout calculations reflect our business information accurately.*

- **Validation Rules:**
  - **Store Name:** Required, 2 to 150 characters.
  - **Address:** Required, 5 to 255 characters.
  - **Phone:** Required, valid phone/contact number format.
  - **Tax Rate (%):** Numeric $\ge 0.00$ and $\le 100.00$ (default 12.00).

- **Acceptance Criteria (`US-SET-01`):**
  - **AC-01.1:** Navigating to Settings renders input fields pre-populated with current settings from `GET /api/v1/settings`.
  - **AC-01.2:** Submitting valid changes updates `store_settings` row `id = 1` and returns HTTP 200 with the updated payload.
  - **AC-01.3:** Cashiers without administrative role cannot access Settings and receive a warning: *"Access Restricted: Administrator privileges required."*

---

### `US-SET-02`: Configurable POS Discount Tiers
- **User Story:**  
  *As a store administrator, I want to add, edit, and delete named discount tiers, so that front-of-house cashiers can apply approved store promotions with a single tap.*

- **Validation Rules:**
  - **Tier Label:** Required, 2 to 30 characters (e.g., "Senior / PWD", "Staff").
  - **Discount Percentage:** Numeric between $0$ and $100$.

- **Acceptance Criteria (`US-SET-02`):**
  - **AC-02.1:** Administrators can add custom discount tiers via inline form (`Label` and `Percentage %`).
  - **AC-02.2:** Tiers render as removable pills with their name and percentage.
  - **AC-02.3:** Saved tiers immediately reflect in `POS.jsx` cart summary, replacing static hardcoded percentage buttons.

---

### `US-SET-03`: Multi-Merchant QR Payment Manager with Instant Auto-Save
- **User Story:**  
  *As a store administrator, I want to upload and manage multiple merchant payment QR codes (GCash, Maya, QR Ph, etc.) with automatic database saving, so that counter customers can scan our latest official account codes without cashier delays.*

- **Validation Rules:**
  - **Provider:** Required; selectable from quick presets (`GCash`, `Maya`, `QR Ph`, `ShopeePay`, `Bank Transfer`) or custom text.
  - **Account Name:** Required, 2 to 100 characters.
  - **Account / Mobile Number:** Required, 4 to 50 characters.
  - **QR Photo:** Required image file (PNG, JPG, WebP), compressed via client canvas before upload.

- **Acceptance Criteria (`US-SET-03`):**
  - **AC-03.1:** Administrators can view all configured merchant QR codes in a responsive card grid showing provider badge, account name, masked account number, and thumbnail.
  - **AC-03.2:** Adding a new QR code automatically persists to `store_settings.qr_codes` via `PUT /api/v1/settings` without requiring a separate page-level save button.
  - **AC-03.3:** Deleting a QR code immediately updates the database and refreshes the register preview.
  - **AC-03.4:** Setting a QR code as "Default" updates `is_default: true` and syncs `qr_image_url` for backwards compatibility.
  - **AC-03.5:** An interactive "Live Register Preview" simulates how the active QR code will appear to counter customers.

---

### `US-SET-04`: Thermal Receipt Customization & Paper Width Simulation
- **User Story:**  
  *As a store administrator, I want to customize our receipt header, footer, and paper width (80mm vs 58mm), so that our physical thermal receipts look professional on our counter printers.*

- **Acceptance Criteria (`US-SET-04`):**
  - **AC-04.1:** The receipt settings card provides textareas for multi-line Header text and Footer text.
  - **AC-04.2:** A toggle allows previewing receipts in both `80mm` (standard POS roll) and `58mm` (compact mobile roll) widths.
  - **AC-04.3:** Changes immediately render in a live monospace thermal receipt preview card styled with genuine dashed lines and BIR VAT breakdown.

---

## 5. Database Schema & Singleton Table Specification

```sql
-- Store Settings Table (Singleton record enforcing ID = 1)
CREATE TABLE IF NOT EXISTS store_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    store_name VARCHAR(150) NOT NULL DEFAULT 'Copper Crema Coffee & Roastery',
    address TEXT NOT NULL DEFAULT '124 Kalayaan Ave, Diliman, Quezon City, Metro Manila',
    phone VARCHAR(50) NOT NULL DEFAULT '+63 2 8920 1234',
    tax_rate_pct NUMERIC(5, 2) NOT NULL DEFAULT 12.00,
    receipt_header TEXT NOT NULL DEFAULT 'CRAFTED WITH PASSION • ROASTED WITH PRECISION',
    receipt_footer TEXT NOT NULL DEFAULT 'Salamat sa pagbisita! Thank you for supporting artisan coffee.',
    discount_tiers JSONB DEFAULT '[
        {"id": "1", "label": "None", "percentage": 0},
        {"id": "2", "label": "Promo", "percentage": 5},
        {"id": "3", "label": "Regular", "percentage": 10},
        {"id": "4", "label": "Staff", "percentage": 15},
        {"id": "5", "label": "Senior / PWD", "percentage": 20}
    ]'::jsonb,
    qr_image_url TEXT,
    qr_codes JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```
