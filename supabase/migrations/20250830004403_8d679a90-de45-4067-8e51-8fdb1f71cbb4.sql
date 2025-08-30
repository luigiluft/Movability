-- Activate the first hero slide and ensure at least one is always active
UPDATE hero_slides 
SET is_active = true 
WHERE id = '2cfcac1b-c018-4c13-af25-477fb607ed42';

-- Create function to ensure at least one hero slide is always active
CREATE OR REPLACE FUNCTION ensure_hero_slide_active()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if we're trying to deactivate the last active slide
  IF NEW.is_active = false THEN
    -- Count remaining active slides (excluding current one being updated)
    IF (SELECT COUNT(*) FROM hero_slides WHERE is_active = true AND id != NEW.id) = 0 THEN
      RAISE EXCEPTION 'Pelo menos um slide deve permanecer ativo no Hero';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to enforce the rule
DROP TRIGGER IF EXISTS hero_slide_active_check ON hero_slides;
CREATE TRIGGER hero_slide_active_check
  BEFORE UPDATE ON hero_slides
  FOR EACH ROW
  EXECUTE FUNCTION ensure_hero_slide_active();