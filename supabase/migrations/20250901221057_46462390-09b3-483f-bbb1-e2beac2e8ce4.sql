-- Limpeza completa dos dados de navegação
-- 1. Salvar o valor de selected_collections atual (se existir)
DO $$
DECLARE
    current_selected_collections TEXT;
BEGIN
    -- Buscar valor atual de selected_collections
    SELECT value INTO current_selected_collections 
    FROM site_content 
    WHERE section = 'navigation_menu' 
    AND key LIKE '%selected_collections%' 
    AND value != '[]' 
    AND value IS NOT NULL
    LIMIT 1;

    -- Remover TODOS os registros de navigation_menu
    DELETE FROM site_content WHERE section = 'navigation_menu';

    -- Inserir registros limpos e padronizados
    INSERT INTO site_content (key, value, section, field_type, is_active) VALUES
    ('selected_collections', COALESCE(current_selected_collections, '[]'), 'navigation_menu', 'array', true),
    ('max_visible_items', '6', 'navigation_menu', 'number', true),
    ('show_icons', 'true', 'navigation_menu', 'boolean', true),
    ('display_style', 'horizontal', 'navigation_menu', 'text', true);
END $$;