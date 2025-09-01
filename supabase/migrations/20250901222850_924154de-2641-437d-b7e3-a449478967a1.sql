-- Limpar configuração de selected_collections para mostrar todas as coleções automaticamente
-- Remove a configuração atual que está limitando a apenas uma coleção
DELETE FROM site_content 
WHERE section = 'navigation_menu' 
AND key = 'selected_collections';

-- Inserir configuração padrão para usar todas as coleções
INSERT INTO site_content (section, key, value, is_active, field_type)
VALUES ('navigation_menu', 'selected_collections', '[]', true, 'array')
ON CONFLICT DO NOTHING;

-- Garantir que outras configurações do menu estejam ativas
UPDATE site_content 
SET is_active = true 
WHERE section = 'navigation_menu' 
AND key IN ('max_visible_items', 'show_icons', 'display_style');