-- Enable required extensions for security features (if not exists)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create audit log table only if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'security_audit_logs') THEN
    CREATE TABLE public.security_audit_logs (
      id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
      user_id uuid REFERENCES auth.users(id),
      action text NOT NULL,
      table_name text NOT NULL,
      record_id text,
      ip_address inet,
      user_agent text,
      success boolean NOT NULL DEFAULT true,
      error_message text,
      created_at timestamp with time zone NOT NULL DEFAULT now()
    );
    
    -- Enable RLS on audit logs
    ALTER TABLE public.security_audit_logs ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;

-- Create or replace security functions
CREATE OR REPLACE FUNCTION public.encrypt_sensitive_data(data text, key_name text DEFAULT 'shopify_encryption_key')
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  encryption_key text;
BEGIN
  -- Get encryption key (using a fixed salt for simplicity)
  encryption_key := encode(digest(key_name || 'luft_bikes_security_salt_2025', 'sha256'), 'hex');
  
  -- Encrypt data using AES
  RETURN encode(encrypt(data::bytea, encryption_key::bytea, 'aes'), 'base64');
END;
$$;

CREATE OR REPLACE FUNCTION public.decrypt_sensitive_data(encrypted_data text, key_name text DEFAULT 'shopify_encryption_key')
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  encryption_key text;
  decrypted_data text;
BEGIN
  -- Only allow admins to decrypt
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Only admins can decrypt sensitive data';
  END IF;
  
  -- Get encryption key
  encryption_key := encode(digest(key_name || 'luft_bikes_security_salt_2025', 'sha256'), 'hex');
  
  -- Decrypt data
  decrypted_data := convert_from(decrypt(decode(encrypted_data, 'base64'), encryption_key::bytea, 'aes'), 'UTF8');
  
  RETURN decrypted_data;
END;
$$;

CREATE OR REPLACE FUNCTION public.mask_email(email text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  local_part text;
  domain_part text;
  at_position int;
BEGIN
  IF email IS NULL THEN
    RETURN NULL;
  END IF;
  
  at_position := position('@' in email);
  
  IF at_position = 0 THEN
    RETURN '***';
  END IF;
  
  local_part := left(email, at_position - 1);
  domain_part := substring(email from at_position);
  
  IF length(local_part) <= 2 THEN
    local_part := repeat('*', length(local_part));
  ELSE
    local_part := left(local_part, 2) || repeat('*', length(local_part) - 2);
  END IF;
  
  RETURN local_part || domain_part;
END;
$$;

CREATE OR REPLACE FUNCTION public.mask_phone(phone text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF phone IS NULL OR length(phone) < 4 THEN
    RETURN '***';
  END IF;
  
  RETURN repeat('*', length(phone) - 4) || right(phone, 4);
END;
$$;

-- Add encrypted columns to shopify_config if they don't exist
ALTER TABLE public.shopify_config 
ADD COLUMN IF NOT EXISTS storefront_access_token_encrypted text,
ADD COLUMN IF NOT EXISTS is_encrypted boolean DEFAULT false;

-- Create or replace policies for audit logs
DROP POLICY IF EXISTS "Only admins can view audit logs" ON public.security_audit_logs;
DROP POLICY IF EXISTS "System can insert audit logs" ON public.security_audit_logs;

CREATE POLICY "Only admins can view audit logs" 
ON public.security_audit_logs 
FOR SELECT 
USING (is_admin());

CREATE POLICY "System can insert audit logs" 
ON public.security_audit_logs 
FOR INSERT 
WITH CHECK (true);

-- Create function to log admin actions
CREATE OR REPLACE FUNCTION public.log_admin_action(
  action_type text,
  target_table text,
  target_id text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.security_audit_logs (
    user_id,
    action,
    table_name,
    record_id
  ) VALUES (
    auth.uid(),
    action_type,
    target_table,
    target_id
  );
EXCEPTION WHEN OTHERS THEN
  -- Silently fail to not break main operations
  NULL;
END;
$$;