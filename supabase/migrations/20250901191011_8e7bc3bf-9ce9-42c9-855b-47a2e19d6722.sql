-- FASE 1: CORREÇÃO URGENTE DA ORDEM DAS SEÇÕES
-- Corrigir sort_order duplicado que está causando inconsistências

-- Reorganizar ordem correta baseada na homepage real
UPDATE site_sections SET sort_order = 0 WHERE section_key = 'header';
UPDATE site_sections SET sort_order = 1 WHERE section_key = 'hero'; 
UPDATE site_sections SET sort_order = 2 WHERE section_key = 'navigation_menu';
UPDATE site_sections SET sort_order = 3 WHERE section_key = 'promotional_banner';
UPDATE site_sections SET sort_order = 4 WHERE section_key = 'seminovas';
UPDATE site_sections SET sort_order = 5 WHERE section_key = 'most_requested';
UPDATE site_sections SET sort_order = 6 WHERE section_key = 'top_brands';
UPDATE site_sections SET sort_order = 7 WHERE section_key = 'testimonials';
UPDATE site_sections SET sort_order = 8 WHERE section_key = 'affiliates';
UPDATE site_sections SET sort_order = 9 WHERE section_key = 'newsletter';
UPDATE site_sections SET sort_order = 10 WHERE section_key = 'footer';

-- Garantir que não haja sort_order duplicado no futuro
CREATE UNIQUE INDEX IF NOT EXISTS idx_site_sections_sort_order_unique 
ON site_sections(sort_order) WHERE is_active = true;