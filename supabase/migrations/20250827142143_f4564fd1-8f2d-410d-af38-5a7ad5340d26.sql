-- Primeiro, removemos a constraint problemática se existir
ALTER TABLE categories DROP CONSTRAINT IF EXISTS categories_shopify_collection_id_unique;

-- Limpar categorias duplicadas/inválidas
DELETE FROM categories WHERE shopify_collection_id IS NULL;

-- Inserir collections temporárias baseadas nos logs que vimos
INSERT INTO categories (name, shopify_collection_id, sort_order) VALUES
  ('SEMINOVAS', 'gid://shopify/Collection/446506959147', 1),
  ('Componentes', 'gid://shopify/Collection/446506991915', 2),
  ('TESTE COLLECTION', 'gid://shopify/Collection/446507024683', 3),
  ('Triathlon', 'gid://shopify/Collection/446507057451', 4),
  ('Óculos', 'gid://shopify/Collection/446507090219', 5)
ON CONFLICT DO NOTHING;