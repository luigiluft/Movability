-- Fix section order and add missing sections with proper content fields (corrected)

-- First, update existing sections with correct sort order
UPDATE site_sections_new SET sort_order = 1 WHERE section_key = 'promotional_banner';
UPDATE site_sections_new SET sort_order = 4 WHERE section_key = 'hero';
UPDATE site_sections_new SET sort_order = 8 WHERE section_key = 'testimonial';
UPDATE site_sections_new SET sort_order = 9 WHERE section_key = 'newsletter';
UPDATE site_sections_new SET sort_order = 10 WHERE section_key = 'footer';

-- Add missing essential sections
INSERT INTO site_sections_new (section_key, section_title, section_type, sort_order) VALUES 
('header', 'Header', 'content', 2),
('navigation_menu', 'Menu de Navegação', 'content', 3),
('most_requested', 'Mais Solicitados', 'products', 5),
('top_brands', 'Top Marcas', 'brands', 6),
('seminovas', 'Seminovas', 'products', 7)
ON CONFLICT (section_key) DO UPDATE SET 
  sort_order = EXCLUDED.sort_order,
  section_title = EXCLUDED.section_title;

-- Add content fields for Header section
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, sort_order) VALUES
('header', 'logo_text', 'text', 'Texto do Logo', 'Barcellos', 'Texto principal do logo', 1),
('header', 'search_placeholder', 'text', 'Placeholder da Busca', 'O que você está procurando?', 'Texto placeholder do campo de busca', 2),
('header', 'language_display', 'text', 'Idioma/País', 'PT | BR', 'Texto de exibição do idioma/país', 3),
('header', 'login_button_text', 'text', 'Texto Botão Login', 'Entrar', 'Texto do botão de login', 4),
('header', 'show_admin_link', 'boolean', 'Mostrar Link Admin', 'true', 'Exibir link para administração', 5),
('header', 'show_language', 'boolean', 'Mostrar Idioma', 'true', 'Exibir seletor de idioma', 6)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Add content fields for Navigation Menu section  
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, sort_order) VALUES
('navigation_menu', 'show_all_collections', 'boolean', 'Mostrar Todas Coleções', 'true', 'Exibir botão "Todos" na navegação', 1),
('navigation_menu', 'max_items_display', 'text', 'Máx Items Exibidos', '8', 'Número máximo de coleções exibidas', 2),
('navigation_menu', 'scroll_enabled', 'boolean', 'Scroll Horizontal', 'true', 'Permitir scroll horizontal nos itens', 3)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Add content fields for Most Requested section
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, sort_order) VALUES
('most_requested', 'title', 'text', 'Título da Seção', 'Mais Solicitados', 'Título principal da seção', 1),
('most_requested', 'button_text', 'text', 'Texto do Botão', 'Ver Bikes Mais Solicitadas →', 'Texto do botão de ação', 2),
('most_requested', 'button_link', 'text', 'Link do Botão', '/products', 'URL do botão de ação', 3),
('most_requested', 'products_limit', 'text', 'Limite de Produtos', '6', 'Número de produtos exibidos', 4),
('most_requested', 'show_collection_nav', 'boolean', 'Mostrar Navegação Coleções', 'true', 'Exibir navegação de coleções', 5),
('most_requested', 'background_color', 'color', 'Cor de Fundo', 'transparent', 'Cor de fundo da seção', 6)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Add content fields for Top Brands section
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, sort_order) VALUES
('top_brands', 'title', 'text', 'Título da Seção', 'Top Marcas', 'Título principal da seção', 1),
('top_brands', 'subtitle', 'text', 'Subtítulo', '', 'Subtítulo opcional da seção', 2),
('top_brands', 'background_color', 'color', 'Cor de Fundo', 'hsl(var(--secondary))', 'Cor de fundo da seção', 3),
('top_brands', 'columns_mobile', 'text', 'Colunas Mobile', '2', 'Número de colunas em mobile', 4),
('top_brands', 'columns_tablet', 'text', 'Colunas Tablet', '3', 'Número de colunas em tablet', 5),
('top_brands', 'columns_desktop', 'text', 'Colunas Desktop', '6', 'Número de colunas em desktop', 6),
('top_brands', 'show_brand_names', 'boolean', 'Mostrar Nomes das Marcas', 'false', 'Exibir nome das marcas abaixo dos logos', 7)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Add content fields for Seminovas section
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, sort_order) VALUES
('seminovas', 'title', 'text', 'Título da Seção', 'Seminovas Certificadas', 'Título principal da seção', 1),
('seminovas', 'subtitle', 'text', 'Subtítulo', 'Bikes seminovas inspecionadas e certificadas', 'Subtítulo da seção', 2),
('seminovas', 'button_text', 'text', 'Texto do Botão', 'Ver Todas as Seminovas', 'Texto do botão de ação', 3),
('seminovas', 'button_link', 'text', 'Link do Botão', '/seminovas', 'URL do botão de ação', 4),
('seminovas', 'products_limit', 'text', 'Limite de Produtos', '6', 'Número de produtos exibidos', 5),
('seminovas', 'background_color', 'color', 'Cor de Fundo', 'transparent', 'Cor de fundo da seção', 6)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Update testimonial section fields
UPDATE site_content_new SET 
  field_value = 'NA IMPRENSA'
WHERE section_key = 'testimonial' AND field_key = 'subtitle';

UPDATE site_content_new SET 
  field_value = 'Para dar confiança aos compradores, a Barcellos também inspeciona, testa e autentica cada bike que passa por aqui. No "Programa de Certificação" do site, um mecânico do WorldTour examina cada bicicleta.'
WHERE section_key = 'testimonial' AND field_key = 'testimonial_1_text';

UPDATE site_content_new SET 
  field_value = 'Bikerumor.com'
WHERE section_key = 'testimonial' AND field_key = 'testimonial_1_name';

-- Add missing testimonial fields
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, sort_order) VALUES
('testimonial', 'background_color', 'color', 'Cor de Fundo', 'transparent', 'Cor de fundo da seção', 6),
('testimonial', 'text_alignment', 'text', 'Alinhamento do Texto', 'center', 'Alinhamento do conteúdo', 7)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;