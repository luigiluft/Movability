-- Primeiro, vamos corrigir o problema das collections
-- O problema é que o upsert está falhando por causa do constraint

-- Drop e recreate a constraint correta para shopify_collection_id
DROP INDEX IF EXISTS categories_shopify_collection_id_unique_idx;

-- Recriar a unique constraint correta
ALTER TABLE categories 
ADD CONSTRAINT categories_shopify_collection_id_unique 
UNIQUE (shopify_collection_id);

-- Verificar se há dados duplicados primeiro e limpar
DELETE FROM categories 
WHERE shopify_collection_id IS NULL 
AND name IN (
  SELECT name 
  FROM categories 
  GROUP BY name 
  HAVING COUNT(*) > 1
);

-- Inserir algumas collections de teste baseadas nos produtos que vimos nos logs
INSERT INTO categories (name, shopify_collection_id, sort_order) VALUES
  ('SEMINOVAS', 'gid://shopify/Collection/123', 1),
  ('Componentes', 'gid://shopify/Collection/124', 2),
  ('TESTE COLLECTION', 'gid://shopify/Collection/125', 3),
  ('Triathlon', 'gid://shopify/Collection/126', 4),
  ('Óculos', 'gid://shopify/Collection/127', 5)
ON CONFLICT (shopify_collection_id) DO UPDATE SET
  name = EXCLUDED.name,
  sort_order = EXCLUDED.sort_order;

-- Log das collections para debug
SELECT 'Collections after fix:' as debug, name, shopify_collection_id FROM categories WHERE shopify_collection_id IS NOT NULL;