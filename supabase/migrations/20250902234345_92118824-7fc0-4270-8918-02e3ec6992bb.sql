-- Remove client credentials from tidio_config table as they should only be in Supabase secrets
ALTER TABLE public.tidio_config 
DROP COLUMN IF EXISTS client_id,
DROP COLUMN IF EXISTS client_secret;