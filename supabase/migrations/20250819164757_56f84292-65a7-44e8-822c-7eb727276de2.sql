-- Add default_variant_id column to products table for cart operations
ALTER TABLE products ADD COLUMN IF NOT EXISTS default_variant_id TEXT;