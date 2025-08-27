-- Create test product-collection relationships for immediate functionality
-- Insert some test relationships between existing products and categories

-- First, let's get some product and category IDs to create test relationships
INSERT INTO product_collections (product_id, category_id) 
SELECT p.id, c.id 
FROM products p
CROSS JOIN categories c
WHERE p.id IN (
  SELECT id FROM products LIMIT 3
)
AND c.shopify_collection_id IS NOT NULL
LIMIT 10;

-- Show the results
SELECT 
  pc.product_id,
  pc.category_id,
  p.title as product_title,
  c.name as category_name
FROM product_collections pc
JOIN products p ON pc.product_id = p.id
JOIN categories c ON pc.category_id = c.id;