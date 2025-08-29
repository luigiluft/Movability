-- Phase 1: Rename categories table to collections
ALTER TABLE categories RENAME TO collections;

-- Phase 2: Update product_collections table to use collection_id instead of category_id
ALTER TABLE product_collections RENAME COLUMN category_id TO collection_id;

-- Phase 3: Update RLS policies for the renamed table
DROP POLICY IF EXISTS "Admin can manage categories" ON public.collections;
DROP POLICY IF EXISTS "Categories are viewable by everyone" ON public.collections;

CREATE POLICY "Admin can manage collections" 
ON public.collections 
FOR ALL 
USING (true);

CREATE POLICY "Collections are viewable by everyone" 
ON public.collections 
FOR SELECT 
USING (true);

-- Phase 4: Update RLS policies for product_collections
DROP POLICY IF EXISTS "Admin can manage product collections" ON public.product_collections;
DROP POLICY IF EXISTS "Product collections are viewable by everyone" ON public.product_collections;

CREATE POLICY "Admin can manage product collections" 
ON public.product_collections 
FOR ALL 
USING (true);

CREATE POLICY "Product collections are viewable by everyone" 
ON public.product_collections 
FOR SELECT 
USING (true);

-- Phase 5: Update category_settings table to reference collections
ALTER TABLE category_settings RENAME COLUMN category_id TO collection_id;