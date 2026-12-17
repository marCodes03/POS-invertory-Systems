-- Migration: 003_discount_tiers_and_qr_code.sql
-- Description: Add configurable discount tiers and checkout QR payment image to store_settings

ALTER TABLE store_settings 
  ADD COLUMN IF NOT EXISTS discount_tiers JSONB NOT NULL DEFAULT '[
    {"label": "None", "percentage": 0},
    {"label": "Promo", "percentage": 5},
    {"label": "Regular", "percentage": 10},
    {"label": "Staff", "percentage": 15},
    {"label": "Senior / PWD", "percentage": 20}
  ]'::jsonb,
  ADD COLUMN IF NOT EXISTS qr_image_url TEXT;

COMMENT ON COLUMN store_settings.discount_tiers IS 'Configurable discount presets for POS cart';
COMMENT ON COLUMN store_settings.qr_image_url IS 'Store payment QR photo (GCash/Maya) for checkout display';
