-- CORREÇÃO SIMPLES: Limpeza e Reorganização do CMS

-- 1. REMOVER SEÇÕES DUPLICADAS ESPECÍFICAS
DELETE FROM site_content WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key LIKE '%_1756727738766%'
);
DELETE FROM site_content_fields WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key LIKE '%_1756727738766%'
);
DELETE FROM site_sections WHERE section_key LIKE '%_1756727738766%';

-- Remover seção "imprensa" conflitante se existir
DELETE FROM site_content WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key = 'imprensa'
);
DELETE FROM site_content_fields WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key = 'imprensa'
);
DELETE FROM site_sections WHERE section_key = 'imprensa';

-- 2. CORRIGIR SORT_ORDER PARA ORDEM CORRETA
UPDATE site_sections SET sort_order = 1 WHERE section_key = 'promotional_banner';
UPDATE site_sections SET sort_order = 2 WHERE section_key = 'header';
UPDATE site_sections SET sort_order = 3 WHERE section_key = 'navigation_menu';
UPDATE site_sections SET sort_order = 4 WHERE section_key = 'hero';
UPDATE site_sections SET sort_order = 5 WHERE section_key = 'most_requested';
UPDATE site_sections SET sort_order = 6 WHERE section_key = 'top_brands';
UPDATE site_sections SET sort_order = 7 WHERE section_key = 'seminovas';
UPDATE site_sections SET sort_order = 8 WHERE section_key = 'newsletter';
UPDATE site_sections SET sort_order = 9 WHERE section_key = 'footer';

-- Renomear testimonial para não conflitar
UPDATE site_sections SET 
  section_key = 'testimonial_press',
  section_title = 'Depoimentos & Imprensa',
  sort_order = 7.5
WHERE section_key = 'testimonial';

-- 3. ADICIONAR SEÇÃO NEWSLETTER SE NÃO EXISTIR
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active)
SELECT 'newsletter', 'Newsletter', 'content', 8, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'newsletter');

-- 4. ADICIONAR SEÇÃO FOOTER SE NÃO EXISTIR
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active)
SELECT 'footer', 'Footer', 'content', 9, true
WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE section_key = 'footer');