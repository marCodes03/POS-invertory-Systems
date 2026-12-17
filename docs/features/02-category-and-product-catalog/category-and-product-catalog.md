# Module 2: Category & Product Catalog Management

## 1. Module Overview
This module manages the product database and structural classification (categories) for **Copper Crema Coffee**. It forms the backbone of both the café inventory ledger and the POS checkout screen. It uses **GUID/UUID** for primary keys across categories and products, supports automated sequential SKU tracking (`CC-{CAT}-00X`), cost vs. selling price management, low-stock reorder thresholds, client-side image compression, and an authentic roasted coffee bean SVG fallback for products without uploaded photography.

---

## 2. Database Schema Architecture

```mermaid
erDiagram
    CATEGORIES ||--o{ PRODUCTS : "classifies"

    CATEGORIES {
        uuid id PK "gen_random_uuid()"
        string name "Category display name"
        string code UK "Natural slug e.g. 'HOT', 'COLD', 'BAKE'"
        string color_hex "Hex badge accent color e.g. '#D97706'"
        int display_order "Sorting weight for navigation pills"
        boolean is_active "Default true"
        timestamp created_at
        timestamp updated_at
    }

    PRODUCTS {
        uuid id PK "gen_random_uuid()"
        uuid category_id FK "References categories(id)"
        string name "Item title e.g. 'Spanish Latte'"
        string sku UK "Unique Stock Keeping Unit (e.g., 'CC-HOT-001')"
        decimal cost_price "Purchase unit cost (>= 0)"
        decimal selling_price "Retail unit price (> 0)"
        int stock_quantity "On-hand count (>= 0)"
        int reorder_threshold "Low stock alert threshold (default 10)"
        string image_url "Base64 or URL thumbnail"
        boolean is_active "Default true"
        timestamp created_at
        timestamp updated_at
    }
```

---

## 3. Features & Capabilities Breakdown

1. **Category Management via Slide-in Drawer:** Admin CRUD organized through `CategoryDrawer.jsx` (UD-006) capturing Name, Code/Slug, Display Order, and Color Hex code for visual menu tabs.
2. **Product Master Record & Pricing Safeguards:** Captures Name, Category, Cost Price, Selling Price, Low-Stock Reorder Threshold, and Image. Prevents saving when Selling Price is lower than Cost Price (`MARGIN_BELOW_COST`).
3. **Automated Sequential SKU Generator:** `GET /api/v1/products/sku/generate?category_code=...` queries existing catalog items and dynamically assigns next sequential identifier (`CC-{CAT}-00X`).
4. **Artisan Coffee Bean SVG Fallback:** When a product has no image or fails to load, `ProductImage.jsx` renders an organic tilted roasted coffee bean SVG with golden crema S-groove (UD-002, ADR-013).
5. **Client-Side Canvas Image Compression:** `ImageDropzone.jsx` compresses uploaded photos using an HTML5 canvas element to max 600×600 JPEG at 0.85 quality, storing lightweight Base64 data directly in PostgreSQL (ADR-015).
6. **Dynamic Gross Margin Telemetry:** `GET /api/v1/products` calculates margin percentages on the fly:
   $$\text{Margin \%} = \text{ROUND}\left(\frac{\text{Selling Price} - \text{Cost Price}}{\text{Selling Price}} \times 100, 1\right)$$
7. **Fast Catalog Search & Deferred Filtering:** Uses React 18 `useDeferredValue` for smooth keyword searching across Product Name and SKU without UI stutter.
8. **Unsaved Changes Guard Dialog:** Both `ProductDrawer.jsx` and `CategoryDrawer.jsx` detect unsaved inputs and warn users before closing (UD-014, ADR-018).

---

## 4. User Stories & Acceptance Criteria

```mermaid
flowchart TD
    subgraph ProductCreation["Product Creation Flow"]
        OpenDrawer[Open Product Drawer] --> InputBasics[Enter Name & Pick Category]
        InputBasics --> AutoSKU[Optional: Auto-Generate Sequential SKU]
        AutoSKU --> EnterPrices[Enter Cost & Selling Price]
        EnterPrices --> CheckMargin{Selling Price >= Cost Price?}
        CheckMargin -- No --> MarginErr["Alert: Selling price cannot be below cost"]
        CheckMargin -- Yes --> UploadImg[Optional: Upload Photo via Dropzone]
        UploadImg --> SaveProd[Click Save Product -> Persist to DB]
    end
```

---

### `US-CAT-01`: Category Management (Admin CRUD via Drawer)
- **User Story:**  
  *As an administrator, I want to create, update, and sort categories with color accents using a slide-in drawer, so that café beverages and pastries are organized for fast counter selection.*

- **Acceptance Criteria (`US-CAT-01`):**
  - **AC-01.1:** Clicking `"+ New Category"` opens `CategoryDrawer.jsx` (540px width).
  - **AC-01.2:** Captures `Category Name`, `Category Code`, `Display Order`, and `Color Hex`.
  - **AC-01.3:** Category Code must be unique; duplicate codes return HTTP 409 (`DUPLICATE_CODE`).
  - **AC-01.4:** Editing existing categories updates their visual order and accent badge color immediately.

---

### `US-CAT-02`: Product Creation & Attribute Validation
- **User Story:**  
  *As an administrator, I want to add products with cost, price, stock threshold, and artwork, so that items are available for checkout with margin safeguards.*

- **Acceptance Criteria (`US-CAT-02`):**
  - **AC-02.1:** Name and Category are required fields.
  - **AC-02.2:** If Selling Price is less than Cost Price:
    - **Validation Error:** *"Selling price (₱X.XX) cannot be lower than cost price (₱Y.YY)."*
  - **AC-02.3:** Clicking `"Auto-Generate SKU"` calls the SKU generation API to populate unique code based on category prefix.
  - **AC-02.4:** Uploading an image compresses it in browser to max 600×600 before upload.
  - **AC-02.5:** If no image is provided, the product automatically displays the Roasted Coffee Bean SVG badge.

---

## 5. Database Schema & Indexes

```sql
-- 1. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    color_hex VARCHAR(7) NOT NULL DEFAULT '#D97706',
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Products Table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    name VARCHAR(150) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    cost_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    selling_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    reorder_threshold INT NOT NULL DEFAULT 10 CHECK (reorder_threshold >= 0),
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
```
