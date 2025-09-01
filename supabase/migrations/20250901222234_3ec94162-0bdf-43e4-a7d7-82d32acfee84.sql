-- Limpar chaves duplicadas na seção most_requested
-- Primeiro, identificar e remover a chave duplicada problemática
DELETE FROM site_content 
WHERE section = 'most_requested' 
AND key = 'most_requested_most_requested';

-- Garantir que todas as seções ativas estejam com is_active = true
UPDATE site_content 
SET is_active = true 
WHERE section IN ('most_requested', 'seminovas') 
AND (is_active IS NULL OR is_active = false);