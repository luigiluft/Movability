-- Fix remaining function search path warnings
CREATE OR REPLACE FUNCTION public.is_admin_enhanced(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
  
  -- Log admin access attempt (only if not already admin to avoid infinite loops)
  IF auth.uid() IS NOT NULL THEN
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
  END IF;
  
  RETURN is_admin_user;
END;
$function$;

CREATE OR REPLACE FUNCTION public.log_sensitive_modification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Log modifications to sensitive tables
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
$function$;