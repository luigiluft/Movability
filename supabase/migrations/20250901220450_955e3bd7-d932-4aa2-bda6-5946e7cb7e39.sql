-- Correção definitiva para o erro 409 - Three-step swap para evitar violação da constraint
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
  
  -- Three-step swap para evitar violação da constraint idx_site_sections_sort_order_unique
  -- Passo 1: Mover seção 1 para valor temporário negativo
  UPDATE site_sections 
  SET sort_order = -1 
  WHERE id = section_id_1;
  
  -- Passo 2: Mover seção 2 para posição original da seção 1
  UPDATE site_sections 
  SET sort_order = section_1_order 
  WHERE id = section_id_2;
  
  -- Passo 3: Mover seção 1 para posição original da seção 2
  UPDATE site_sections 
  SET sort_order = section_2_order 
  WHERE id = section_id_1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;