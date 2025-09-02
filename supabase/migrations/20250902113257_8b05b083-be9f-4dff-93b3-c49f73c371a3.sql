-- Fix all remaining function search path warnings
CREATE OR REPLACE FUNCTION public.mask_email(email text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION public.mask_phone(phone text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $function$
BEGIN
  IF phone IS NULL OR length(phone) < 4 THEN
    RETURN '***';
  END IF;
  
  RETURN repeat('*', length(phone) - 4) || right(phone, 4);
END;
$function$;