-- Make price column nullable to handle products without valid prices
ALTER TABLE public.products ALTER COLUMN price DROP NOT NULL;

-- Add a check constraint to ensure price is positive when not null
ALTER TABLE public.products ADD CONSTRAINT price_positive_check CHECK (price IS NULL OR price >= 0);

-- Add index for better performance on price queries
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price) WHERE price IS NOT NULL;