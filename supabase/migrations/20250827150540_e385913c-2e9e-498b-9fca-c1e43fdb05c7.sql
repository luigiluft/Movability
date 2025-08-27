-- Remove duplicate categories keeping only the ones with products
DELETE FROM categories c1
WHERE c1.shopify_collection_id IS NOT NULL 
AND EXISTS (
  SELECT 1 FROM categories c2 
  WHERE c2.shopify_collection_id = c1.shopify_collection_id 
  AND c2.id != c1.id
  AND c2.created_at < c1.created_at
);

-- Add unique constraint to prevent future duplications
ALTER TABLE categories ADD CONSTRAINT unique_shopify_collection_id UNIQUE (shopify_collection_id);

-- Create promotional_banners table for header banners
CREATE TABLE public.promotional_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  background_color TEXT NOT NULL DEFAULT '#000000',
  text_color TEXT NOT NULL DEFAULT '#ffffff',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for promotional_banners
ALTER TABLE public.promotional_banners ENABLE ROW LEVEL SECURITY;

-- Create policies for promotional_banners
CREATE POLICY "Admin can manage promotional banners" 
ON public.promotional_banners 
FOR ALL 
USING (true);

CREATE POLICY "Banners are viewable by everyone" 
ON public.promotional_banners 
FOR SELECT 
USING (true);

-- Create hero_slides table for dynamic hero content
CREATE TABLE public.hero_slides (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  button_text TEXT,
  button_link TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for hero_slides
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

-- Create policies for hero_slides
CREATE POLICY "Admin can manage hero slides" 
ON public.hero_slides 
FOR ALL 
USING (true);

CREATE POLICY "Hero slides are viewable by everyone" 
ON public.hero_slides 
FOR SELECT 
USING (true);

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_promotional_banners_updated_at
BEFORE UPDATE ON public.promotional_banners
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hero_slides_updated_at
BEFORE UPDATE ON public.hero_slides
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default promotional banner
INSERT INTO public.promotional_banners (title, background_color, text_color, is_active, sort_order)
VALUES ('Frete grátis em pedidos acima de R$ 2.500. Promoções de verão com até 30% de desconto!', '#000000', '#ffffff', true, 0);

-- Insert default hero slide
INSERT INTO public.hero_slides (image_url, title, subtitle, button_text, button_link, sort_order, is_active)
VALUES ('/lovable-uploads/hero-bike.jpg', 'Experiência Premium de Ciclismo', 'Equipamentos profissionais de ciclismo para atletas que buscam performance e qualidade superior', 'Comprar Agora', '/categoria/triathlon', 0, true);