-- Corrigir definitivamente a função swap_section_order com implementação atômica robusta
CREATE OR REPLACE FUNCTION public.swap_section_order(section_id_1 uuid, section_id_2 uuid)
RETURNS void AS $$
DECLARE
  section_1_order integer;
  section_2_order integer;
BEGIN
  -- Buscar os valores atuais de sort_order para ambas as seções
  SELECT sort_order INTO section_1_order 
  FROM site_sections 
  WHERE id = section_id_1;
  
  SELECT sort_order INTO section_2_order 
  FROM site_sections 
  WHERE id = section_id_2;
  
  -- Verificar se ambas as seções existem
  IF section_1_order IS NULL OR section_2_order IS NULL THEN
    RAISE EXCEPTION 'Uma ou ambas as seções não foram encontradas';
  END IF;
  
  -- Executar a troca atômica usando as variáveis capturadas
  UPDATE site_sections 
  SET sort_order = section_2_order 
  WHERE id = section_id_1;
  
  UPDATE site_sections 
  SET sort_order = section_1_order 
  WHERE id = section_id_2;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;