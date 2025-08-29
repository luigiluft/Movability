-- Add missing site content fields for Header, Footer, Homepage, and Hero sections

-- Insert Header section fields
INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'header_logo_alt',
  'Alt Text do Logo',
  'text',
  'Texto alternativo para o logo no cabeçalho',
  false,
  1
FROM site_sections s WHERE s.section_key = 'header';

INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'header_menu_color',
  'Cor do Menu',
  'color',
  'Cor dos links do menu de navegação',
  false,
  2
FROM site_sections s WHERE s.section_key = 'header';

-- Insert Footer section fields
INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'footer_copyright',
  'Texto Copyright',
  'text',
  'Texto de copyright no rodapé',
  true,
  1
FROM site_sections s WHERE s.section_key = 'footer';

INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'footer_phone',
  'Telefone',
  'text',
  'Número de telefone para contato',
  false,
  2
FROM site_sections s WHERE s.section_key = 'footer';

INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'footer_email',
  'Email',
  'text',
  'Email para contato',
  false,
  3
FROM site_sections s WHERE s.section_key = 'footer';

INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'footer_address',
  'Endereço',
  'textarea',
  'Endereço da loja física',
  false,
  4
FROM site_sections s WHERE s.section_key = 'footer';

-- Insert Homepage section fields
INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'homepage_title',
  'Título da Página',
  'text',
  'Título principal da página inicial',
  true,
  1
FROM site_sections s WHERE s.section_key = 'homepage';

INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'homepage_description',
  'Descrição SEO',
  'textarea',
  'Descrição da página para SEO',
  false,
  2
FROM site_sections s WHERE s.section_key = 'homepage';

INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'homepage_intro_text',
  'Texto Introdutório',
  'textarea',
  'Texto de introdução da página inicial',
  false,
  3
FROM site_sections s WHERE s.section_key = 'homepage';

-- Insert Hero section fields
INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'hero_autoplay',
  'Autoplay',
  'boolean',
  'Ativar transição automática dos slides',
  false,
  1
FROM site_sections s WHERE s.section_key = 'hero';

INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'hero_speed',
  'Velocidade Transição (ms)',
  'text',
  'Velocidade da transição entre slides em milissegundos',
  false,
  2
FROM site_sections s WHERE s.section_key = 'hero';

INSERT INTO site_content_fields (section_id, field_key, field_label, field_type, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'hero_height',
  'Altura da Seção',
  'text',
  'Altura da seção hero (ex: 500px, 60vh)',
  false,
  3
FROM site_sections s WHERE s.section_key = 'hero';