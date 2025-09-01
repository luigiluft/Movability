-- Enable required extensions for security features
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create audit log table for tracking access to sensitive data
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

-- Only admins can view audit logs
CREATE POLICY "Only admins can view audit logs" 
ON public.security_audit_logs 
FOR SELECT 
USING (is_admin());

-- System can insert audit logs
CREATE POLICY "System can insert audit logs" 
ON public.security_audit_logs 
FOR INSERT 
WITH CHECK (true);

-- Create enhanced is_admin function with logging
CREATE OR REPLACE FUNCTION public.is_admin_enhanced(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  user_role text;
  is_admin_user boolean := false;
BEGIN
  -- Check if user exists and get role
  SELECT role INTO user_role 
  FROM public.profiles 
  WHERE profiles.user_id = is_admin_enhanced.user_id;
  
  -- Determine if user is admin
  is_admin_user := (user_role = 'admin');
  
  -- Log admin access attempt
  INSERT INTO public.security_audit_logs (
    user_id, 
    action, 
    table_name, 
    success
  ) VALUES (
    is_admin_enhanced.user_id,
    'admin_check',
    'profiles',
    is_admin_user
  );
  
  RETURN is_admin_user;
END;
$$;

-- Create function to encrypt sensitive data
CREATE OR REPLACE FUNCTION public.encrypt_sensitive_data(data text, key_name text DEFAULT 'shopify_encryption_key')
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  encryption_key text;
BEGIN
  -- Get encryption key (in production, this would be from vault)
  encryption_key := encode(digest(key_name || current_setting('app.settings.encryption_salt', true), 'sha256'), 'hex');
  
  -- Encrypt data using AES
  RETURN encode(encrypt(data::bytea, encryption_key::bytea, 'aes'), 'base64');
END;
$$;

-- Create function to decrypt sensitive data (only for admins)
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
  
  -- Log decryption attempt
  INSERT INTO public.security_audit_logs (
    user_id, 
    action, 
    table_name
  ) VALUES (
    auth.uid(),
    'decrypt_sensitive_data',
    'shopify_config'
  );
  
  -- Get encryption key
  encryption_key := encode(digest(key_name || current_setting('app.settings.encryption_salt', true), 'sha256'), 'hex');
  
  -- Decrypt data
  decrypted_data := convert_from(decrypt(decode(encrypted_data, 'base64'), encryption_key::bytea, 'aes'), 'UTF8');
  
  RETURN decrypted_data;
END;
$$;

-- Create function to mask email addresses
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
  -- Find @ position
  at_position := position('@' in email);
  
  IF at_position = 0 THEN
    RETURN '***';
  END IF;
  
  -- Split email into local and domain parts
  local_part := left(email, at_position - 1);
  domain_part := substring(email from at_position);
  
  -- Mask local part (show first 2 chars, rest as *)
  IF length(local_part) <= 2 THEN
    local_part := repeat('*', length(local_part));
  ELSE
    local_part := left(local_part, 2) || repeat('*', length(local_part) - 2);
  END IF;
  
  RETURN local_part || domain_part;
END;
$$;

-- Create function to mask phone numbers
CREATE OR REPLACE FUNCTION public.mask_phone(phone text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF phone IS NULL OR length(phone) < 4 THEN
    RETURN '***';
  END IF;
  
  -- Show last 4 digits only
  RETURN repeat('*', length(phone) - 4) || right(phone, 4);
END;
$$;

-- Add encrypted columns to shopify_config (keep original for backward compatibility)
ALTER TABLE public.shopify_config 
ADD COLUMN IF NOT EXISTS storefront_access_token_encrypted text,
ADD COLUMN IF NOT EXISTS is_encrypted boolean DEFAULT false;

-- Create secure view for shopify orders (with masked data for non-admins)
CREATE OR REPLACE VIEW public.shopify_orders_secure AS
SELECT 
  id,
  shopify_order_id,
  order_number,
  CASE 
    WHEN is_admin() THEN email 
    ELSE mask_email(email) 
  END as email,
  customer_name,
  CASE 
    WHEN is_admin() THEN phone 
    ELSE mask_phone(phone) 
  END as phone,
  currency,
  financial_status,
  fulfillment_status,
  total_price,
  CASE 
    WHEN is_admin() THEN line_items 
    ELSE NULL 
  END as line_items,
  CASE 
    WHEN is_admin() THEN shipping_address 
    ELSE NULL 
  END as shipping_address,
  CASE 
    WHEN is_admin() THEN billing_address 
    ELSE NULL 
  END as billing_address,
  CASE 
    WHEN is_admin() THEN customer_data 
    ELSE NULL 
  END as customer_data,
  created_at,
  updated_at
FROM public.shopify_orders;

-- Create RLS policy for the secure view
CREATE POLICY "Secure shopify orders view access" 
ON public.shopify_orders_secure 
FOR SELECT 
USING (true);

-- Create function to log sensitive data access
CREATE OR REPLACE FUNCTION public.log_sensitive_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Log access to sensitive tables
  INSERT INTO public.security_audit_logs (
    user_id,
    action,
    table_name,
    record_id
  ) VALUES (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id::text, OLD.id::text)
  );
  
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$;

-- Add triggers for sensitive data access logging
CREATE TRIGGER shopify_config_access_log
  AFTER SELECT OR INSERT OR UPDATE OR DELETE ON public.shopify_config
  FOR EACH ROW EXECUTE FUNCTION public.log_sensitive_access();

CREATE TRIGGER shopify_orders_access_log
  AFTER SELECT OR INSERT OR UPDATE OR DELETE ON public.shopify_orders
  FOR EACH ROW EXECUTE FUNCTION public.log_sensitive_access();

-- Set encryption salt (in production, this should be set via environment)
ALTER DATABASE postgres SET app.settings.encryption_salt = 'luft_bikes_security_salt_2025';