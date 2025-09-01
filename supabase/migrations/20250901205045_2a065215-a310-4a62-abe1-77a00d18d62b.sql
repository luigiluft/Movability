-- Renomear seção "Mais Procuradas" para "Todos os Produtos"
UPDATE site_sections 
SET section_title = 'Todos os Produtos'
WHERE section_key = 'most_requested';

-- Atualizar conteúdos da seção para usar nomenclatura correta
UPDATE site_content 
SET value = 'Todos os Produtos'
WHERE section = 'most_requested' AND key = 'title';

UPDATE site_content 
SET value = 'Ver Todos os Produtos'
WHERE section = 'most_requested' AND key = 'button_text';