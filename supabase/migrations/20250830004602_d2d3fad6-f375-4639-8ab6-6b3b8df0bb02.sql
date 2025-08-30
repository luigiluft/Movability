-- Fix function search path security warning by setting search_path
CREATE OR REPLACE FUNCTION ensure_hero_slide_active()
RETURNS TRIGGER AS $$
BEGIN
  -- Set search_path for security
  SET search_path = public, pg_temp;
  
  -- Check if we're trying to deactivate the last active slide
  IF NEW.is_active = false THEN
    -- Count remaining active slides (excluding current one being updated)
    IF (SELECT COUNT(*) FROM hero_slides WHERE is_active = true AND id != NEW.id) = 0 THEN
      RAISE EXCEPTION 'Pelo menos um slide deve permanecer ativo no Hero';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;