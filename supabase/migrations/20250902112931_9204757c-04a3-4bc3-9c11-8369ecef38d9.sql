-- Fix function search path warnings for security functions
CREATE OR REPLACE FUNCTION public.encrypt_sensitive_data(data text, key_name text DEFAULT 'shopify_encryption_key'::text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  encryption_key text;
BEGIN
  -- Get encryption key (using a fixed salt for simplicity)
  encryption_key := encode(digest(key_name || 'luft_bikes_security_salt_2025', 'sha256'), 'hex');
  
  -- Encrypt data using AES
  RETURN encode(encrypt(data::bytea, encryption_key::bytea, 'aes'), 'base64');
END;
$function$;

CREATE OR REPLACE FUNCTION public.decrypt_sensitive_data(encrypted_data text, key_name text DEFAULT 'shopify_encryption_key'::text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
$function$;