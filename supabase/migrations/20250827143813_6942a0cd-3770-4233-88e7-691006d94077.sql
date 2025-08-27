-- Remove duplicate categories, keeping only those with shopify_collection_id
WITH duplicates AS (
  SELECT id, name, shopify_collection_id,
    ROW_NUMBER() OVER (PARTITION BY name ORDER BY 
      CASE WHEN shopify_collection_id IS NOT NULL THEN 0 ELSE 1 END,
      created_at ASC
    ) as rn
  FROM categories
),
categories_to_delete AS (
  SELECT id FROM duplicates WHERE rn > 1
)
DELETE FROM categories WHERE id IN (SELECT id FROM categories_to_delete);

-- Clean up orphaned product_collections
DELETE FROM product_collections 
WHERE category_id NOT IN (SELECT id FROM categories);

-- Add site_content table for customizable text content
CREATE TABLE IF NOT EXISTS public.site_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  section TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admin can manage site content" 
ON public.site_content 
FOR ALL 
USING (true);

CREATE POLICY "Site content is viewable by everyone" 
ON public.site_content 
FOR SELECT 
USING (true);

-- Create trigger for timestamps
CREATE TRIGGER update_site_content_updated_at
BEFORE UPDATE ON public.site_content
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default content
INSERT INTO public.site_content (key, value, section, description) VALUES
('hero_title', 'Sua Loja de Bicicletas Premium', 'hero', 'Título principal do hero'),
('hero_subtitle', 'Descubra as melhores bicicletas e acessórios para sua jornada', 'hero', 'Subtítulo do hero'),
('site_name', 'Bike Store', 'general', 'Nome da loja'),
('footer_text', '© 2024 Bike Store. Todos os direitos reservados.', 'footer', 'Texto do rodapé'),
('offers_title', 'Ofertas Especiais', 'offers', 'Título da seção de ofertas'),
('newsletter_title', 'Fique por dentro das novidades', 'newsletter', 'Título do newsletter')
ON CONFLICT (key) DO NOTHING;