-- First, create content fields for sections that have specialized editors but no fields

-- Promotional Banner Section Fields
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
    'banner_text',
    'text',
    'Texto do Banner',
    'Texto exibido no banner promocional',
    true,
    0
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'promotional_banner' AND scf.field_key = 'banner_text'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
    'background_color',
    'color',
    'Cor de Fundo',
    'Cor de fundo do banner promocional',
    false,
    1
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'promotional_banner' AND scf.field_key = 'background_color'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'promotional_banner'),
    'text_color',
    'color',
    'Cor do Texto',
    'Cor do texto do banner promocional',
    false,
    2
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'promotional_banner' AND scf.field_key = 'text_color'
);

-- Navigation Menu Section Fields
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'navigation_menu'),
    'show_all_collections',
    'boolean',
    'Mostrar Botão "Ver Todas"',
    'Exibir botão para ver todas as coleções',
    false,
    0
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'navigation_menu' AND scf.field_key = 'show_all_collections'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'navigation_menu'),
    'max_items',
    'number',
    'Máximo de Itens',
    'Número máximo de itens do menu a exibir',
    false,
    1
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'navigation_menu' AND scf.field_key = 'max_items'
);

-- Most Requested Section Fields
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'most_requested'),
    'title',
    'text',
    'Título da Seção',
    'Título da seção Mais Solicitados',
    true,
    0
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'most_requested' AND scf.field_key = 'title'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'most_requested'),
    'button_text',
    'text',
    'Texto do Botão',
    'Texto do botão "Ver Todas"',
    false,
    1
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'most_requested' AND scf.field_key = 'button_text'
);

-- Seminovas Section Fields
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'seminovas'),
    'title',
    'text',
    'Título da Seção',
    'Título da seção Seminovas',
    true,
    0
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'seminovas' AND scf.field_key = 'title'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'seminovas'),
    'button_text',
    'text',
    'Texto do Botão',
    'Texto do botão "Ver Todas"',
    false,
    1
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'seminovas' AND scf.field_key = 'button_text'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'seminovas'),
    'collection_id',
    'select',
    'Coleção a Exibir',
    'Selecione a coleção de produtos seminovas',
    false,
    2
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'seminovas' AND scf.field_key = 'collection_id'
);

-- Top Brands Section Fields
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'top_brands'),
    'title',
    'text',
    'Título da Seção',
    'Título da seção Top Marcas',
    true,
    0
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'top_brands' AND scf.field_key = 'title'
);

-- Testimonial Section Fields
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'testimonial'),
    'section_label',
    'text',
    'Rótulo da Seção',
    'Texto pequeno acima do depoimento (ex: NA IMPRENSA)',
    false,
    0
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'testimonial' AND scf.field_key = 'section_label'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'testimonial'),
    'quote',
    'textarea',
    'Citação',
    'Texto principal do depoimento',
    true,
    1
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'testimonial' AND scf.field_key = 'quote'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'testimonial'),
    'source',
    'text',
    'Fonte',
    'Fonte do depoimento (ex: Bikerumor.com)',
    true,
    2
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'testimonial' AND scf.field_key = 'source'
);

-- Affiliates Section Fields
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
    'title',
    'text',
    'Título da Seção',
    'Título da seção Afiliados',
    true,
    0
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'affiliates' AND scf.field_key = 'title'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
    'description',
    'textarea',
    'Descrição',
    'Descrição do programa de afiliados',
    true,
    1
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'affiliates' AND scf.field_key = 'description'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'affiliates'),
    'button_text',
    'text',
    'Texto do Botão',
    'Texto do botão de ação',
    false,
    2
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'affiliates' AND scf.field_key = 'button_text'
);

-- Newsletter Section Fields
INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'newsletter'),
    'title',
    'text',
    'Título da Newsletter',
    'Título da seção de newsletter',
    true,
    0
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'newsletter' AND scf.field_key = 'title'
);

INSERT INTO site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order)
SELECT 
    (SELECT id FROM site_sections WHERE section_key = 'newsletter'),
    'description',
    'textarea',
    'Descrição',
    'Descrição da newsletter',
    false,
    1
WHERE NOT EXISTS (
    SELECT 1 FROM site_content_fields scf 
    JOIN site_sections ss ON scf.section_id = ss.id 
    WHERE ss.section_key = 'newsletter' AND scf.field_key = 'description'
);

-- Now fix the section ordering to match visual flow (top to bottom)
-- Promotional Banner should be first (0)
UPDATE site_sections SET sort_order = 0 WHERE section_key = 'promotional_banner';

-- Header (1)
UPDATE site_sections SET sort_order = 1 WHERE section_key = 'header';

-- Navigation (2) 
UPDATE site_sections SET sort_order = 2 WHERE section_key = 'navigation_menu';

-- Hero (3)
UPDATE site_sections SET sort_order = 3 WHERE section_key = 'hero';

-- Most Requested (4)
UPDATE site_sections SET sort_order = 4 WHERE section_key = 'most_requested';

-- Seminovas (5)
UPDATE site_sections SET sort_order = 5 WHERE section_key = 'seminovas';

-- Top Brands (6)
UPDATE site_sections SET sort_order = 6 WHERE section_key = 'top_brands';

-- Testimonial (7)
UPDATE site_sections SET sort_order = 7 WHERE section_key = 'testimonial';

-- Affiliates (8)
UPDATE site_sections SET sort_order = 8 WHERE section_key = 'affiliates';

-- Newsletter (9)
UPDATE site_sections SET sort_order = 9 WHERE section_key = 'newsletter';

-- Footer (10)
UPDATE site_sections SET sort_order = 10 WHERE section_key = 'footer';

-- Set other sections to higher sort orders to keep them at the bottom but organized
UPDATE site_sections SET sort_order = 20 WHERE section_key = 'homepage';
UPDATE site_sections SET sort_order = 21 WHERE section_key = 'header.banner';
UPDATE site_sections SET sort_order = 22 WHERE section_key = 'header.logo';
UPDATE site_sections SET sort_order = 23 WHERE section_key = 'header.navigation';
UPDATE site_sections SET sort_order = 24 WHERE section_key = 'homepage.brands';
UPDATE site_sections SET sort_order = 25 WHERE section_key = 'homepage.newsletter';
UPDATE site_sections SET sort_order = 26 WHERE section_key = 'footer.contact';
UPDATE site_sections SET sort_order = 27 WHERE section_key = 'footer.social';
UPDATE site_sections SET sort_order = 28 WHERE section_key = 'footer.links';
UPDATE site_sections SET sort_order = 29 WHERE section_key = 'footer.copyright';