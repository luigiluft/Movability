-- Create comprehensive site customization tables

-- Table for managing different types of site sections
CREATE TABLE public.site_sections_new (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  section_key TEXT NOT NULL UNIQUE,
  section_title TEXT NOT NULL,
  section_type TEXT NOT NULL CHECK (section_type IN ('hero', 'brands', 'testimonial', 'newsletter', 'footer', 'products', 'content')),
  parent_section TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for storing content fields for each section
CREATE TABLE public.site_content_new (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  section_key TEXT NOT NULL,
  field_key TEXT NOT NULL,
  field_type TEXT NOT NULL DEFAULT 'text' CHECK (field_type IN ('text', 'textarea', 'image', 'url', 'color', 'number', 'boolean', 'json')),
  field_label TEXT NOT NULL,
  field_value TEXT,
  field_description TEXT,
  is_required BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  validation_rules JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(section_key, field_key)
);

-- Table for brand management (make Top Brands dynamic)
CREATE TABLE public.brand_management (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  brand_name TEXT NOT NULL,
  vendor_name TEXT, -- Maps to product.vendor field
  logo_url TEXT,
  custom_logo_url TEXT, -- For uploaded custom logos
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert default site sections
INSERT INTO public.site_sections_new (section_key, section_title, section_type, sort_order) VALUES
('header', 'Cabeçalho', 'content', 1),
('hero', 'Hero Section', 'hero', 2), 
('most_requested', 'Mais Solicitados', 'products', 3),
('top_brands', 'Top Marcas', 'brands', 4),
('testimonial', 'Depoimento', 'testimonial', 5),
('newsletter', 'Newsletter', 'newsletter', 6),
('footer', 'Rodapé', 'footer', 7);

-- Insert default content fields for each section
INSERT INTO public.site_content_new (section_key, field_key, field_type, field_label, field_value, sort_order) VALUES
-- Header
('header', 'site_name', 'text', 'Nome do Site', 'Barcellos - Bikes Premium', 1),
('header', 'tagline', 'text', 'Tagline', 'Sua próxima bike, a um clique de distância', 2),

-- Most Requested section
('most_requested', 'title', 'text', 'Título da Seção', 'Mais Solicitados', 1),
('most_requested', 'subtitle', 'text', 'Subtítulo', 'Descubra as bikes mais procuradas pelos ciclistas', 2),
('most_requested', 'button_text', 'text', 'Texto do Botão', 'Ver Bikes Mais Solicitadas →', 3),
('most_requested', 'show_collection_filter', 'boolean', 'Mostrar Filtro de Coleções', 'true', 4),

-- Top Brands section  
('top_brands', 'title', 'text', 'Título da Seção', 'Top Marcas', 1),
('top_brands', 'subtitle', 'text', 'Subtítulo', 'As melhores marcas do mercado mundial', 2),
('top_brands', 'background_color', 'color', 'Cor de Fundo', '#f8f9fa', 3),

-- Testimonial section
('testimonial', 'quote', 'textarea', 'Citação', 'Para dar confiança aos compradores, a Barcellos também inspeciona, testa e autentica cada bike que passa por aqui. No "Programa de Certificação" do site, um mecânico do WorldTour examina cada bicicleta.', 1),
('testimonial', 'author', 'text', 'Autor', '— Bikerumor.com', 2),
('testimonial', 'section_label', 'text', 'Rótulo da Seção', 'NA IMPRENSA', 3),
('testimonial', 'background_image', 'image', 'Imagem de Fundo', '', 4),

-- Newsletter section
('newsletter', 'title', 'text', 'Título Principal', 'Junte-se ao Clube', 1),
('newsletter', 'subtitle', 'textarea', 'Subtítulo', 'Ofertas exclusivas, novidades em primeira mão e conteúdo premium alimentando sua paixão.', 2),
('newsletter', 'highlight_text', 'text', 'Texto de Destaque', 'Sem spam, apenas BIKES!', 3),
('newsletter', 'badge_text', 'text', 'Texto do Badge', 'Clube Exclusivo de Ciclistas', 4),
('newsletter', 'button_text', 'text', 'Texto do Botão', 'Inscrever-se', 5),
('newsletter', 'subscribers_count', 'text', 'Número de Inscritos', '50k+', 6),
('newsletter', 'satisfaction_rate', 'text', 'Taxa de Satisfação', '98%', 7),

-- Footer section
('footer', 'copyright_text', 'text', 'Texto de Copyright', '© 2024 BikeStore. Todos os direitos reservados.', 1),
('footer', 'company_description', 'textarea', 'Descrição da Empresa', 'Sua próxima bike, a um clique de distância. Especialistas em ciclismo com mais de 10 anos de experiência.', 2),
('footer', 'phone', 'text', 'Telefone', '(11) 3456-7890', 3),
('footer', 'address', 'text', 'Endereço', 'São Paulo, SP - Brasil', 4),
('footer', 'hours', 'text', 'Horário de Funcionamento', 'Seg-Sex: 8h às 18h', 5),
('footer', 'newsletter_title', 'text', 'Título Newsletter', 'Fique por dentro das melhores ofertas', 6),
('footer', 'newsletter_description', 'textarea', 'Descrição Newsletter', 'Receba primeiro as promoções exclusivas, lançamentos e dicas dos melhores ciclistas', 7);

-- Insert default brands from the current hardcoded list
INSERT INTO public.brand_management (brand_name, vendor_name, logo_url, sort_order) VALUES
('BMC', 'BMC', '/lovable-uploads/c3986245-5ece-4984-9e5a-855201aee6a7.png', 1),
('Bianchi', 'Bianchi', '/lovable-uploads/70730e19-f5f8-4f58-9013-a8c97e9ce744.png', 2),  
('Wilier', 'Wilier', '/lovable-uploads/689b6f7b-b63c-4100-a0fe-6675e01e4f7f.png', 3),
('Pinarello', 'Pinarello', '/lovable-uploads/a744b9b8-68a6-422c-98ae-4ca2d4614dea.png', 4),
('Scott', 'Scott', '/lovable-uploads/3f2253c3-a7e3-48cb-8dc4-66c098236084.png', 5),
('Giant', 'Giant', '/lovable-uploads/f3db7fda-3226-4153-8f8a-c4d367ae6a4b.png', 6);

-- Enable RLS on all tables
ALTER TABLE public.site_sections_new ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content_new ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_management ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Site sections are viewable by everyone" 
ON public.site_sections_new 
FOR SELECT 
USING (true);

CREATE POLICY "Admin can manage site sections" 
ON public.site_sections_new 
FOR ALL 
USING (true);

CREATE POLICY "Site content is viewable by everyone" 
ON public.site_content_new 
FOR SELECT 
USING (true);

CREATE POLICY "Admin can manage site content" 
ON public.site_content_new 
FOR ALL 
USING (true);

CREATE POLICY "Brand management is viewable by everyone" 
ON public.brand_management 
FOR SELECT 
USING (true);

CREATE POLICY "Admin can manage brands" 
ON public.brand_management 
FOR ALL 
USING (true);

-- Create indexes for better performance
CREATE INDEX idx_site_sections_new_section_key ON public.site_sections_new(section_key);
CREATE INDEX idx_site_sections_new_sort_order ON public.site_sections_new(sort_order);
CREATE INDEX idx_site_content_new_section_key ON public.site_content_new(section_key);
CREATE INDEX idx_site_content_new_sort_order ON public.site_content_new(section_key, sort_order);
CREATE INDEX idx_brand_management_active ON public.brand_management(is_active, sort_order);