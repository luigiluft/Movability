-- ETAPA 1: LIMPEZA COMPLETA DO BANCO DE DADOS
-- Remove seções duplicadas e órfãs, mantém apenas as principais

-- Delete orphaned and duplicate sections, keeping only the main ones
DELETE FROM site_content WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key IN (
    'header.banner', 'header.logo', 'header.navigation', 'header.navigation', 
    'homepage', 'homepage.brands', 'homepage.newsletter',
    'footer.contact', 'footer.social', 'footer.links', 'footer.copyright'
  )
);

DELETE FROM site_content_fields WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key IN (
    'header.banner', 'header.logo', 'header.navigation', 'header.navigation', 
    'homepage', 'homepage.brands', 'homepage.newsletter',
    'footer.contact', 'footer.social', 'footer.links', 'footer.copyright'
  )
);

DELETE FROM site_sections WHERE section_key IN (
  'header.banner', 'header.logo', 'header.navigation', 'header.navigation', 
  'homepage', 'homepage.brands', 'homepage.newsletter',
  'footer.contact', 'footer.social', 'footer.links', 'footer.copyright'
);

-- Update sort_order to be clean and sequential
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

-- ETAPA 2: PREPARAR FOOTER EDITÁVEL
-- Ensure footer section exists and add all necessary content fields
INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_company_description',
  'company_description',
  'Sua próxima bike, a um clique de distância. Especialistas em ciclismo com mais de 10 anos de experiência.',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_company_description'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_phone',
  'phone',
  '(11) 3456-7890',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_phone'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_address',
  'address',
  'São Paulo, SP - Brasil',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_address'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_hours',
  'hours',
  'Seg-Sex: 8h às 18h',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_hours'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_instagram_url',
  'instagram_url',
  '',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_instagram_url'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_youtube_url',
  'youtube_url',
  '',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_youtube_url'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_linkedin_url',
  'linkedin_url',
  '',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_linkedin_url'
);

-- Add more footer content fields for full customization
INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_copyright_text',
  'copyright_text',
  '© 2024 BikeStore. Todos os direitos reservados.',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_copyright_text'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_newsletter_title',
  'newsletter_title',
  'Fique por dentro das melhores ofertas',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_newsletter_title'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'footer'),
  'footer_newsletter_description',
  'newsletter_description',
  'Receba primeiro as promoções exclusivas, lançamentos e dicas dos melhores ciclistas',
  'footer',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'footer_newsletter_description'
);

-- ETAPA 3: ADICIONAR CAMPOS ESSENCIAIS PARA HEADER E BANNER
-- Ensure promotional banner has all needed fields
INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'banner_title',
  'title',
  'Frete Grátis nas compras acima de R$ 2.500',
  'promotional_banner',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'banner_title'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'banner_background_color',
  'background_color',
  '#000000',
  'promotional_banner',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'banner_background_color'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'banner_text_color',
  'text_color',
  '#ffffff',
  'promotional_banner',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'banner_text_color'
);

-- Ensure header has necessary fields for logo and brand info
INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'header'),
  'header_logo_url',
  'logo_url',
  '',
  'header',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'header_logo_url'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'header'),
  'header_brand_name',
  'brand_name',
  'Barcellos',
  'header',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'header_brand_name'
);

INSERT INTO site_content (section_id, key, field_key, value, section, is_active) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'header'),
  'header_search_placeholder',
  'search_placeholder',
  'Buscar produtos...',
  'header',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content WHERE key = 'header_search_placeholder'
);

-- Clean up any duplicate content entries
DELETE FROM site_content a USING site_content b 
WHERE a.id > b.id 
AND a.key = b.key 
AND a.field_key = b.field_key;