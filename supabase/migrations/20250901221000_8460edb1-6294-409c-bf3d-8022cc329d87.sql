-- Correção completa do menu de navegação
-- 1. Limpar dados inconsistentes e duplicados
DELETE FROM site_content 
WHERE section = 'navigation_menu' 
AND key IN ('navigation_menu', 'max_items_display');

-- 2. Padronizar chaves para o formato esperado pelo DynamicNavigationMenu
UPDATE site_content 
SET key = 'selected_collections'
WHERE section = 'navigation_menu' 
AND key = 'collections';

UPDATE site_content 
SET key = 'max_visible_items', value = COALESCE(value, '6')
WHERE section = 'navigation_menu' 
AND key = 'max_items';

-- 3. Garantir que existam registros com valores padrão se não existirem
INSERT INTO site_content (key, value, section, field_type, is_active)
SELECT 'selected_collections', '[]', 'navigation_menu', 'array', true
WHERE NOT EXISTS (
    SELECT 1 FROM site_content 
    WHERE section = 'navigation_menu' AND key = 'selected_collections'
);

INSERT INTO site_content (key, value, section, field_type, is_active)
SELECT 'max_visible_items', '6', 'navigation_menu', 'number', true
WHERE NOT EXISTS (
    SELECT 1 FROM site_content 
    WHERE section = 'navigation_menu' AND key = 'max_visible_items'
);

INSERT INTO site_content (key, value, section, field_type, is_active)
SELECT 'show_icons', 'true', 'navigation_menu', 'boolean', true
WHERE NOT EXISTS (
    SELECT 1 FROM site_content 
    WHERE section = 'navigation_menu' AND key = 'show_icons'
);

INSERT INTO site_content (key, value, section, field_type, is_active)
SELECT 'display_style', 'horizontal', 'navigation_menu', 'text', true
WHERE NOT EXISTS (
    SELECT 1 FROM site_content 
    WHERE section = 'navigation_menu' AND key = 'display_style'
);

-- 4. Garantir que existe a seção navigation_menu
INSERT INTO site_sections (section_key, section_title, section_type, is_active, sort_order)
SELECT 'navigation_menu', 'Menu de Navegação', 'navigation', true, 10
WHERE NOT EXISTS (
    SELECT 1 FROM site_sections 
    WHERE section_key = 'navigation_menu'
);