-- Limpeza do banco de dados e correção da estrutura de seções

-- 1. Limpar seções duplicadas (remover hero_1756727738766)
DELETE FROM site_content WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key LIKE 'hero_%' AND section_key != 'hero'
);
DELETE FROM site_content_fields WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key LIKE 'hero_%' AND section_key != 'hero'
);
DELETE FROM site_sections WHERE section_key LIKE 'hero_%' AND section_key != 'hero';

-- 2. Consolidar Imprensa e Depoimentos em uma única seção "testimonial"
UPDATE site_content SET section_id = (
  SELECT id FROM site_sections WHERE section_key = 'testimonial' LIMIT 1
) WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key = 'imprensa'
);

UPDATE site_content_fields SET section_id = (
  SELECT id FROM site_sections WHERE section_key = 'testimonial' LIMIT 1
) WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key = 'imprensa'
);

-- Remover seção imprensa duplicada
DELETE FROM site_sections WHERE section_key = 'imprensa';

-- 3. Atualizar sort_order das seções existentes primeiro
UPDATE site_sections SET sort_order = 1 WHERE section_key = 'promotional_banner';
UPDATE site_sections SET sort_order = 2 WHERE section_key = 'header';
UPDATE site_sections SET sort_order = 3 WHERE section_key = 'navigation_menu';
UPDATE site_sections SET sort_order = 4 WHERE section_key = 'hero';
UPDATE site_sections SET sort_order = 5 WHERE section_key = 'most_requested';
UPDATE site_sections SET sort_order = 6 WHERE section_key = 'seminovas';
UPDATE site_sections SET sort_order = 7 WHERE section_key = 'top_brands';
UPDATE site_sections SET sort_order = 8 WHERE section_key = 'testimonial';
UPDATE site_sections SET sort_order = 9 WHERE section_key = 'affiliates';
UPDATE site_sections SET sort_order = 10 WHERE section_key = 'newsletter';
UPDATE site_sections SET sort_order = 11 WHERE section_key = 'footer';

-- 4. Garantir que as seções principais existam
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'promotional_banner', 'Banner Promocional', 'banner', 1, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'promotional_banner');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'header', 'Cabeçalho', 'header', 2, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'header');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'navigation_menu', 'Menu de Navegação', 'navigation', 3, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'navigation_menu');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'hero', 'Hero Principal', 'hero', 4, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'hero');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'most_requested', 'Mais Solicitados', 'products', 5, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'most_requested');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'seminovas', 'Seminovas', 'products', 6, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'seminovas');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'top_brands', 'Top Marcas', 'brands', 7, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'top_brands');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'testimonial', 'Depoimentos', 'testimonial', 8, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'testimonial');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'affiliates', 'Afiliados', 'content', 9, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'affiliates');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'newsletter', 'Newsletter', 'newsletter', 10, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'newsletter');

INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) 
SELECT 'footer', 'Rodapé', 'footer', 11, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'footer');