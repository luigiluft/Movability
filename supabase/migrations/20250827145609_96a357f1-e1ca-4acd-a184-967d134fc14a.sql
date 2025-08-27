-- Fix duplicated categories and clean up invalid ones
-- First, let's remove the duplicate "Triathlon" category and keep the most recent one
-- Also remove test categories that don't have real products

-- Remove the older "Triathlon" entry (keeping the newer one from 2025-08-27 14:48:53)
DELETE FROM product_collections WHERE category_id = 'd5edc16a-b507-473e-a63d-a3c4d3f9e239';
DELETE FROM categories WHERE id = 'd5edc16a-b507-473e-a63d-a3c4d3f9e239';

-- Remove test collection category
DELETE FROM product_collections WHERE category_id = '8f31f211-1e00-4b44-9390-cf8e0d06e405';
DELETE FROM categories WHERE id = '8f31f211-1e00-4b44-9390-cf8e0d06e405';

-- Check if "Óculos" category has any products, if not remove it
DELETE FROM product_collections pc
WHERE pc.category_id = 'b2df0658-bcb6-4a2f-8b50-8fa4cd8d0947'
AND NOT EXISTS (
  SELECT 1 FROM products p 
  WHERE p.id = pc.product_id 
  AND (p.tags @> ARRAY['óculos'] OR p.tags @> ARRAY['oculos'] OR LOWER(p.title) LIKE '%oculos%' OR LOWER(p.title) LIKE '%óculos%')
);

-- Remove Óculos category if it has no real product associations
DELETE FROM categories 
WHERE id = 'b2df0658-bcb6-4a2f-8b50-8fa4cd8d0947'
AND NOT EXISTS (
  SELECT 1 FROM product_collections pc 
  WHERE pc.category_id = 'b2df0658-bcb6-4a2f-8b50-8fa4cd8d0947'
);

-- Update sort_order to be sequential and clean
UPDATE categories SET sort_order = 0 WHERE name = 'Triathlon';
UPDATE categories SET sort_order = 1 WHERE name = 'SEMINOVAS';
UPDATE categories SET sort_order = 2 WHERE name = 'Componentes';

-- Show final category status
SELECT id, name, shopify_collection_id, sort_order, 
       (SELECT COUNT(*) FROM product_collections pc WHERE pc.category_id = categories.id) as product_count
FROM categories 
ORDER BY sort_order;