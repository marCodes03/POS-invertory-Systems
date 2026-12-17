-- Migration: 004_multiple_qr_codes.sql
-- Description: Add multiple QR codes JSONB column to store_settings with default provider support

ALTER TABLE store_settings 
  ADD COLUMN IF NOT EXISTS qr_codes JSONB NOT NULL DEFAULT '[]'::jsonb;

COMMENT ON COLUMN store_settings.qr_codes IS 'Array of merchant payment QR codes (GCash, Maya, QR Ph, etc.) with account details and images';

-- Seed default initial QR code if none exists and qr_image_url is present, or a standard tactile default
UPDATE store_settings
SET qr_codes = CASE 
  WHEN qr_image_url IS NOT NULL AND length(trim(qr_image_url)) > 0 THEN 
    jsonb_build_array(
      jsonb_build_object(
        'id', 'qr-default-1',
        'provider', 'GCash / Maya',
        'account_name', store_name,
        'account_number', phone,
        'image_url', qr_image_url,
        'is_default', true
      )
    )
  ELSE '[]'::jsonb
END
WHERE qr_codes = '[]'::jsonb AND qr_image_url IS NOT NULL;
