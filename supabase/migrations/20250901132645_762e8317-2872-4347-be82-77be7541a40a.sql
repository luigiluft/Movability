-- PLANO DE CORREÇÃO COMPLETO: Limpeza e Reorganização do CMS

-- 1. REMOVER SEÇÕES DUPLICADAS E PROBLEMÁTICAS
DELETE FROM site_content WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key LIKE '%_1756727738766%'
);
DELETE FROM site_content_fields WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key LIKE '%_1756727738766%'
);
DELETE FROM site_sections WHERE section_key LIKE '%_1756727738766%';

-- Remover seção "imprensa" conflitante 
DELETE FROM site_content WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key = 'imprensa'
);
DELETE FROM site_content_fields WHERE section_id IN (
  SELECT id FROM site_sections WHERE section_key = 'imprensa'
);
DELETE FROM site_sections WHERE section_key = 'imprensa';

-- 2. RECRIAR NEWSLETTER SE NÃO EXISTIR
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active)
VALUES ('newsletter', 'Newsletter', 'content', 8, true)
ON CONFLICT (section_key) DO UPDATE SET sort_order = 8, is_active = true;

-- 3. ADICIONAR SEÇÃO FOOTER SE NÃO EXISTIR
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active)
VALUES ('footer', 'Footer', 'content', 9, true)
ON CONFLICT (section_key) DO UPDATE SET sort_order = 9, is_active = true;

-- 4. CORRIGIR SORT_ORDER PARA ORDEM CORRETA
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

-- 5. ADICIONAR CAMPOS PARA NEWSLETTER
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'title', 'text', 'Título Principal', 'Título da seção newsletter', 1, true
FROM site_sections s WHERE s.section_key = 'newsletter'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'subtitle', 'text', 'Subtítulo', 'Texto descritivo da newsletter', 2, false
FROM site_sections s WHERE s.section_key = 'newsletter'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'button_text', 'text', 'Texto do Botão', 'Texto do botão de inscrição', 3, true
FROM site_sections s WHERE s.section_key = 'newsletter'
ON CONFLICT (section_id, field_key) DO NOTHING;

-- 6. ADICIONAR CAMPOS PARA FOOTER
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'company_description', 'text', 'Descrição da Empresa', 'Texto descritivo da empresa', 1, true
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'phone', 'text', 'Telefone', 'Número de telefone de contato', 2, true
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'address', 'text', 'Endereço', 'Endereço da empresa', 3, true
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'hours', 'text', 'Horário de Funcionamento', 'Horários de atendimento', 4, true
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'instagram_url', 'text', 'Instagram URL', 'Link do Instagram', 5, false
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'youtube_url', 'text', 'YouTube URL', 'Link do YouTube', 6, false
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'linkedin_url', 'text', 'LinkedIn URL', 'Link do LinkedIn', 7, false
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO NOTHING;

-- 7. ADICIONAR CAMPOS PARA TOP BRANDS
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'title', 'text', 'Título da Seção', 'Título da seção de marcas', 1, true
FROM site_sections s WHERE s.section_key = 'top_brands'
ON CONFLICT (section_id, field_key) DO NOTHING;

-- 8. MELHORAR CAMPOS DO TESTIMONIAL/PRESS
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'section_label', 'text', 'Label da Seção', 'Pequeno texto acima da citação (ex: NA IMPRENSA)', 1, true
FROM site_sections s WHERE s.section_key = 'testimonial_press'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'quote', 'text', 'Citação', 'Texto principal da citação', 2, true
FROM site_sections s WHERE s.section_key = 'testimonial_press'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, sort_order, is_required)
SELECT s.id, 'source', 'text', 'Fonte', 'Fonte da citação (ex: Bikerumor.com)', 3, true
FROM site_sections s WHERE s.section_key = 'testimonial_press'
ON CONFLICT (section_id, field_key) DO NOTHING;

-- 9. ADICIONAR CONTEÚDO PADRÃO ONDE NECESSÁRIO
-- Newsletter padrão
INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'title', 'title', 'newsletter', 'Junte-se ao Clube', true
FROM site_sections s WHERE s.section_key = 'newsletter'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'Junte-se ao Clube';

INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'subtitle', 'subtitle', 'newsletter', 'Ofertas exclusivas, novidades em primeira mão e conteúdo premium alimentando sua paixão.', true
FROM site_sections s WHERE s.section_key = 'newsletter'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'Ofertas exclusivas, novidades em primeira mão e conteúdo premium alimentando sua paixão.';

INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'button_text', 'button_text', 'newsletter', 'Inscrever-se', true
FROM site_sections s WHERE s.section_key = 'newsletter'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'Inscrever-se';

-- Footer padrão
INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'company_description', 'company_description', 'footer', 'Sua próxima bike, a um clique de distância. Especialistas em ciclismo com mais de 10 anos de experiência.', true
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'Sua próxima bike, a um clique de distância. Especialistas em ciclismo com mais de 10 anos de experiência.';

INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'phone', 'phone', 'footer', '(11) 3456-7890', true
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = '(11) 3456-7890';

INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'address', 'address', 'footer', 'São Paulo, SP - Brasil', true
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'São Paulo, SP - Brasil';

INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'hours', 'hours', 'footer', 'Seg-Sex: 8h às 18h', true
FROM site_sections s WHERE s.section_key = 'footer'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'Seg-Sex: 8h às 18h';

-- Top Brands padrão
INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'title', 'title', 'top_brands', 'Top Marcas', true
FROM site_sections s WHERE s.section_key = 'top_brands'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'Top Marcas';

-- Testimonial/Press padrão
INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'section_label', 'section_label', 'testimonial_press', 'NA IMPRENSA', true
FROM site_sections s WHERE s.section_key = 'testimonial_press'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'NA IMPRENSA';

INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'quote', 'quote', 'testimonial_press', 'Para dar confiança aos compradores, a Barcellos também inspeciona, testa e autentica cada bike que passa por aqui. No "Programa de Certificação" do site, um mecânico do WorldTour examina cada bicicleta.', true
FROM site_sections s WHERE s.section_key = 'testimonial_press'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'Para dar confiança aos compradores, a Barcellos também inspeciona, testa e autentica cada bike que passa por aqui. No "Programa de Certificação" do site, um mecânico do WorldTour examina cada bicicleta.';

INSERT INTO site_content (section_id, field_key, key, section, value, is_active)
SELECT s.id, 'source', 'source', 'testimonial_press', 'Bikerumor.com', true
FROM site_sections s WHERE s.section_key = 'testimonial_press'
ON CONFLICT (section_id, field_key) DO UPDATE SET value = 'Bikerumor.com';