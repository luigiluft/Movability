-- Create admin users table
CREATE TABLE public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create shopify_config table for store settings
CREATE TABLE public.shopify_config (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_url TEXT NOT NULL,
  storefront_access_token TEXT NOT NULL,
  store_name TEXT,
  currency TEXT DEFAULT 'BRL',
  domain TEXT,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#000000',
  secondary_color TEXT DEFAULT '#666666',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create products cache table
CREATE TABLE public.products (
  id TEXT NOT NULL PRIMARY KEY,
  shopify_id TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  compare_at_price DECIMAL(10,2),
  images JSONB,
  variants JSONB,
  tags TEXT[],
  product_type TEXT,
  vendor TEXT,
  available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create categories mapping table
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  shopify_collection_id TEXT,
  parent_id UUID REFERENCES public.categories(id),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shopify_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Create policies for public access to products and categories
CREATE POLICY "Products are viewable by everyone" 
ON public.products 
FOR SELECT 
USING (true);

CREATE POLICY "Categories are viewable by everyone" 
ON public.categories 
FOR SELECT 
USING (true);

CREATE POLICY "Shopify config is viewable by everyone" 
ON public.shopify_config 
FOR SELECT 
USING (true);

-- Admin policies (will be restricted later with proper auth)
CREATE POLICY "Admin can manage products" 
ON public.products 
FOR ALL 
USING (true);

CREATE POLICY "Admin can manage categories" 
ON public.categories 
FOR ALL 
USING (true);

CREATE POLICY "Admin can manage shopify config" 
ON public.shopify_config 
FOR ALL 
USING (true);

CREATE POLICY "Admin can manage admin users" 
ON public.admin_users 
FOR ALL 
USING (true);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
CREATE TRIGGER update_shopify_config_updated_at
  BEFORE UPDATE ON public.shopify_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default categories based on the navigation
INSERT INTO public.categories (name, sort_order) VALUES 
('Acessórios', 1),
('Componentes', 2),
('Ferramentas', 3),
('Bicicletas', 4),
('Rodas', 5),
('Quadros', 6),
('Rolo / Apoio', 7),
('Vestuário', 8),
('Natação', 9),
('Nutrição', 10),
('Por Marcas', 11),
('Outlet', 12);