-- Verificar e padronizar dados das seções problemáticas
-- 1. Garantir que todas as chaves estão consistentes

-- Verificar se existe duplicação/inconsistência na seção most_requested
UPDATE site_content 
SET key = REPLACE(key, 'most_requested_most_requested', 'most_requested_collection_id')
WHERE section = 'most_requested' AND key LIKE '%most_requested_most_requested%';

-- Verificar se existe duplicação/inconsistência na seção seminovas  
UPDATE site_content 
SET key = REPLACE(key, 'seminovas_seminovas', 'seminovas_collection_id')
WHERE section = 'seminovas' AND key LIKE '%seminovas_seminovas%';

-- Garantir que todas as seções ativas tenham is_active = true
UPDATE site_content 
SET is_active = true 
WHERE section IN ('most_requested', 'seminovas') AND is_active IS NOT TRUE;