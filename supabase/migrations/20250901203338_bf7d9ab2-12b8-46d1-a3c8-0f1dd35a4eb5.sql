-- Corrigir ordem das seções - Mais Procuradas deve vir antes de Seminovas
UPDATE site_sections 
SET sort_order = 999 
WHERE section_key = 'most_requested';

UPDATE site_sections 
SET sort_order = 4 
WHERE section_key = 'seminovas';

UPDATE site_sections 
SET sort_order = 5 
WHERE section_key = 'most_requested';