-- Fix the search_path security issue for the swap function
CREATE OR REPLACE FUNCTION swap_section_order(section_id_1 uuid, section_id_2 uuid)
RETURNS void AS $$
BEGIN
  -- Perform atomic swap using a single update with CASE
  WITH section_orders AS (
    SELECT id, sort_order 
    FROM site_sections 
    WHERE id IN (section_id_1, section_id_2)
  )
  UPDATE site_sections 
  SET sort_order = CASE 
    WHEN id = section_id_1 THEN (
      SELECT sort_order FROM section_orders WHERE id = section_id_2
    )
    WHEN id = section_id_2 THEN (
      SELECT sort_order FROM section_orders WHERE id = section_id_1
    )
  END
  WHERE id IN (section_id_1, section_id_2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;