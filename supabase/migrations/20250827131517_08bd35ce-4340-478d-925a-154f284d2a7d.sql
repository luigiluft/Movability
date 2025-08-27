-- Create junction table for products and collections relationship
CREATE TABLE IF NOT EXISTS public.product_collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL,
  category_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE,
  UNIQUE(product_id, category_id)
);

-- Enable RLS
ALTER TABLE public.product_collections ENABLE ROW LEVEL SECURITY;

-- Create policies for product_collections
CREATE POLICY "Product collections are viewable by everyone" 
ON public.product_collections 
FOR SELECT 
USING (true);

CREATE POLICY "Admin can manage product collections" 
ON public.product_collections 
FOR ALL
USING (true);

-- Create an index for better performance
CREATE INDEX IF NOT EXISTS idx_product_collections_product_id ON public.product_collections(product_id);
CREATE INDEX IF NOT EXISTS idx_product_collections_category_id ON public.product_collections(category_id);