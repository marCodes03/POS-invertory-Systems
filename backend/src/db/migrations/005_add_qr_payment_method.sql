-- Migration: 005_add_qr_payment_method.sql
-- Description: Add 'QR' payment method code to reference table for digital wallet transactions

INSERT INTO payment_methods (code, name)
VALUES ('QR', 'Digital Wallet / QR (GCash / Maya / QR Ph)')
ON CONFLICT (code) DO UPDATE
SET name = EXCLUDED.name;
