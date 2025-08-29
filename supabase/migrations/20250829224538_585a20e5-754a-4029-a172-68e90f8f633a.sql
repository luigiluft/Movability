-- Create site_sections table for managing all editable site sections
CREATE TABLE public.site_sections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  section_key TEXT NOT NULL UNIQUE, -- e.g., 'header.banner', 'hero.slides', 'footer.contact'
  section_title TEXT NOT NULL, -- Human readable title
  section_type TEXT NOT NULL, -- 'header', 'hero', 'footer', 'content'
  parent_section TEXT NULL, -- For nested sections
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create site_content_fields table for storing field configurations
CREATE TABLE public.site_content_fields (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  section_id UUID NOT NULL REFERENCES public.site_sections(id) ON DELETE CASCADE,
  field_key TEXT NOT NULL, -- e.g., 'title', 'background_color', 'logo_url'
  field_type TEXT NOT NULL, -- 'text', 'textarea', 'image', 'color', 'url', 'boolean'
  field_label TEXT NOT NULL,
  field_description TEXT NULL,
  is_required BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  validation_rules JSONB NULL, -- Store validation rules as JSON
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(section_id, field_key)
);

-- Expand site_content to be more flexible
ALTER TABLE public.site_content DROP CONSTRAINT IF EXISTS unique_section_key;
DROP INDEX IF EXISTS idx_site_content_section_key;

-- Add new columns to site_content
ALTER TABLE public.site_content 
ADD COLUMN IF NOT EXISTS field_type TEXT DEFAULT 'text',
ADD COLUMN IF NOT EXISTS section_id UUID REFERENCES public.site_sections(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS field_key TEXT,
ADD COLUMN IF NOT EXISTS media_url TEXT,
ADD COLUMN IF NOT EXISTS alt_text TEXT,
ADD COLUMN IF NOT EXISTS link_url TEXT,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_site_sections_type ON public.site_sections(section_type);
CREATE INDEX IF NOT EXISTS idx_site_sections_parent ON public.site_sections(parent_section);
CREATE INDEX IF NOT EXISTS idx_site_content_section_field ON public.site_content(section_id, field_key);
CREATE INDEX IF NOT EXISTS idx_site_content_key_section ON public.site_content(key, section);

-- Enable RLS
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content_fields ENABLE ROW LEVEL SECURITY;

-- Create policies for site_sections
CREATE POLICY "Site sections are viewable by everyone" 
ON public.site_sections 
FOR SELECT 
USING (true);

CREATE POLICY "Admin can manage site sections" 
ON public.site_sections 
FOR ALL 
USING (true);

-- Create policies for site_content_fields
CREATE POLICY "Site content fields are viewable by everyone" 
ON public.site_content_fields 
FOR SELECT 
USING (true);

CREATE POLICY "Admin can manage site content fields" 
ON public.site_content_fields 
FOR ALL 
USING (true);

-- Insert default site sections structure
INSERT INTO public.site_sections (section_key, section_title, section_type, parent_section, sort_order) VALUES
-- Header sections
('header', 'Header', 'header', NULL, 1),
('header.banner', 'Banner Promocional', 'header', 'header', 1),
('header.logo', 'Logo e Marca', 'header', 'header', 2),
('header.navigation', 'Menu de Navegação', 'header', 'header', 3),

-- Hero sections  
('hero', 'Seção Hero', 'hero', NULL, 2),
('hero.slides', 'Slides do Hero', 'hero', 'hero', 1),

-- Homepage content sections
('homepage', 'Página Inicial', 'content', NULL, 3),
('homepage.newsletter', 'Newsletter', 'content', 'homepage', 1),
('homepage.brands', 'Marcas', 'content', 'homepage', 2),

-- Footer sections
('footer', 'Rodapé', 'footer', NULL, 4),
('footer.contact', 'Informações de Contato', 'footer', 'footer', 1),
('footer.social', 'Redes Sociais', 'footer', 'footer', 2),
('footer.links', 'Links Rápidos', 'footer', 'footer', 3),
('footer.copyright', 'Copyright', 'footer', 'footer', 4)
ON CONFLICT (section_key) DO NOTHING;

-- Insert field configurations for header banner
INSERT INTO public.site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'title',
  'text',
  'Título do Banner',
  'Texto principal do banner promocional',
  true,
  1
FROM public.site_sections s 
WHERE s.section_key = 'header.banner'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO public.site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'background_color',
  'color',
  'Cor de Fundo',
  'Cor de fundo do banner',
  false,
  2
FROM public.site_sections s 
WHERE s.section_key = 'header.banner'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO public.site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'text_color',
  'color',
  'Cor do Texto',
  'Cor do texto do banner',
  false,
  3
FROM public.site_sections s 
WHERE s.section_key = 'header.banner'
ON CONFLICT (section_id, field_key) DO NOTHING;

-- Insert field configurations for logo section
INSERT INTO public.site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'logo_url',
  'image',
  'Logo',
  'Imagem do logo da empresa',
  false,
  1
FROM public.site_sections s 
WHERE s.section_key = 'header.logo'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO public.site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'company_name',
  'text',
  'Nome da Empresa',
  'Nome da empresa exibido ao lado do logo',
  true,
  2
FROM public.site_sections s 
WHERE s.section_key = 'header.logo'
ON CONFLICT (section_id, field_key) DO NOTHING;

-- Insert field configurations for footer contact
INSERT INTO public.site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'phone',
  'text',
  'Telefone',
  'Número de telefone para contato',
  false,
  1
FROM public.site_sections s 
WHERE s.section_key = 'footer.contact'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO public.site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'email',
  'text',
  'E-mail',
  'E-mail para contato',
  false,
  2
FROM public.site_sections s 
WHERE s.section_key = 'footer.contact'
ON CONFLICT (section_id, field_key) DO NOTHING;

INSERT INTO public.site_content_fields (section_id, field_key, field_type, field_label, field_description, is_required, sort_order) 
SELECT 
  s.id,
  'address',
  'textarea',
  'Endereço',
  'Endereço físico da empresa',
  false,
  3
FROM public.site_sections s 
WHERE s.section_key = 'footer.contact'
ON CONFLICT (section_id, field_key) DO NOTHING;

-- Add trigger for site_sections
CREATE TRIGGER update_site_sections_updated_at
BEFORE UPDATE ON public.site_sections
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add trigger for site_content_fields  
CREATE TRIGGER update_site_content_fields_updated_at
BEFORE UPDATE ON public.site_content_fields
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();