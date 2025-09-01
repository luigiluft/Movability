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
-- Primeiro, migrar conteúdo de "imprensa" para "testimonial" se existir
UPDATE site_content SET section_id = (
  SELECT id FROM site_sections WHERE section_key = 'testimonial'
) WHERE section_id = (
  SELECT id FROM site_sections WHERE section_key = 'imprensa'
);

UPDATE site_content_fields SET section_id = (
  SELECT id FROM site_sections WHERE section_key = 'testimonial'
) WHERE section_id = (
  SELECT id FROM site_sections WHERE section_key = 'imprensa'
);

-- Remover seção imprensa duplicada
DELETE FROM site_sections WHERE section_key = 'imprensa';

-- 3. Garantir que as seções principais existam com os tipos corretos
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active) VALUES 
('promotional_banner', 'Banner Promocional', 'banner', 1, true),
('header', 'Cabeçalho', 'header', 2, true),
('navigation_menu', 'Menu de Navegação', 'navigation', 3, true),
('hero', 'Hero Principal', 'hero', 4, true),
('most_requested', 'Mais Solicitados', 'products', 5, true),
('seminovas', 'Seminovas', 'products', 6, true),
('top_brands', 'Top Marcas', 'brands', 7, true),
('testimonial', 'Depoimentos', 'testimonial', 8, true),
('affiliates', 'Afiliados', 'content', 9, true),
('newsletter', 'Newsletter', 'newsletter', 10, true),
('footer', 'Rodapé', 'footer', 11, true)
ON CONFLICT (section_key) DO UPDATE SET 
  section_title = EXCLUDED.section_title,
  section_type = EXCLUDED.section_type,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active;

-- 4. Migrar dados de promotional_banners para o sistema CMS
-- Primeiro, garantir que os campos necessários existam para promotional_banner
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'banner_text',
  'text', 
  'Texto do Banner',
  'Texto exibido no banner promocional',
  1
WHERE NOT EXISTS (
  SELECT 1 FROM site_content_fields 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'promotional_banner') 
  AND field_key = 'banner_text'
);

INSERT INTO site_content_fields (section_id, field_type, field_key, field_label, field_description, sort_order) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'color',
  'background_color', 
  'Cor de Fundo',
  'Cor de fundo do banner',
  2
WHERE NOT EXISTS (
  SELECT 1 FROM site_content_fields 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'promotional_banner') 
  AND field_key = 'background_color'
);

INSERT INTO site_content_fields (section_id, field_type, field_key, field_label, field_description, sort_order) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'color',
  'text_color', 
  'Cor do Texto',
  'Cor do texto do banner',
  3
WHERE NOT EXISTS (
  SELECT 1 FROM site_content_fields 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'promotional_banner') 
  AND field_key = 'text_color'
);

INSERT INTO site_content_fields (section_id, field_type, field_key, field_label, field_description, sort_order) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'boolean',
  'is_active', 
  'Banner Ativo',
  'Se o banner está ativo',
  4
WHERE NOT EXISTS (
  SELECT 1 FROM site_content_fields 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'promotional_banner') 
  AND field_key = 'is_active'
);

-- Migrar dados do primeiro banner ativo de promotional_banners para site_content
INSERT INTO site_content (section_id, field_key, value, is_active)
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'banner_text',
  title,
  true
FROM promotional_banners 
WHERE is_active = true 
ORDER BY sort_order 
LIMIT 1
ON CONFLICT (section_id, field_key) DO UPDATE SET 
  value = EXCLUDED.value;

INSERT INTO site_content (section_id, field_key, value, is_active)
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'background_color',
  background_color,
  true
FROM promotional_banners 
WHERE is_active = true 
ORDER BY sort_order 
LIMIT 1
ON CONFLICT (section_id, field_key) DO UPDATE SET 
  value = EXCLUDED.value;

INSERT INTO site_content (section_id, field_key, value, is_active)
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'text_color',
  text_color,
  true
FROM promotional_banners 
WHERE is_active = true 
ORDER BY sort_order 
LIMIT 1
ON CONFLICT (section_id, field_key) DO UPDATE SET 
  value = EXCLUDED.value;

INSERT INTO site_content (section_id, field_key, value, is_active)
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
  'is_active',
  'true',
  true
FROM promotional_banners 
WHERE is_active = true 
ORDER BY sort_order 
LIMIT 1
ON CONFLICT (section_id, field_key) DO UPDATE SET 
  value = EXCLUDED.value;

-- 5. Garantir campos necessários para header (incluindo logo upload)
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'header'),
  'logo_url',
  'image', 
  'Logo (Imagem)',
  'Upload da imagem do logo',
  1
WHERE NOT EXISTS (
  SELECT 1 FROM site_content_fields 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'header') 
  AND field_key = 'logo_url'
);

-- 6. Adicionar campos necessários para a seção de afiliados
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
  'title',
  'text', 
  'Título da Seção',
  'Título principal da seção de afiliados',
  1
WHERE NOT EXISTS (
  SELECT 1 FROM site_content_fields 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'affiliates') 
  AND field_key = 'title'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
  'description',
  'textarea', 
  'Descrição',
  'Descrição do programa de afiliados',
  2
WHERE NOT EXISTS (
  SELECT 1 FROM site_content_fields 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'affiliates') 
  AND field_key = 'description'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
  'button_text',
  'text', 
  'Texto do Botão',
  'Texto do botão de call-to-action',
  3
WHERE NOT EXISTS (
  SELECT 1 FROM site_content_fields 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'affiliates') 
  AND field_key = 'button_text'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order) 
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
  'button_link',
  'text', 
  'Link do Botão',
  'URL de destino do botão',
  4
WHERE NOT EXISTS (
  SELECT 1 FROM site_content_fields 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'affiliates') 
  AND field_key = 'button_link'
);

-- Inserir conteúdo padrão para afiliados
INSERT INTO site_content (section_id, field_key, value, is_active)
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
  'title',
  'Programa de Afiliados',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'affiliates') 
  AND field_key = 'title'
);

INSERT INTO site_content (section_id, field_key, value, is_active)
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
  'description',
  'Torne-se nosso parceiro e ganhe comissões vendendo nossas bicicletas premium. Junte-se ao nosso programa de afiliados e comece a lucrar hoje mesmo.',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'affiliates') 
  AND field_key = 'description'
);

INSERT INTO site_content (section_id, field_key, value, is_active)
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
  'button_text',
  'Saiba Mais',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'affiliates') 
  AND field_key = 'button_text'
);

INSERT INTO site_content (section_id, field_key, value, is_active)
SELECT 
  (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
  'button_link',
  '/afiliados',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content 
  WHERE section_id = (SELECT id FROM site_sections WHERE section_key = 'affiliates') 
  AND field_key = 'button_link'
);