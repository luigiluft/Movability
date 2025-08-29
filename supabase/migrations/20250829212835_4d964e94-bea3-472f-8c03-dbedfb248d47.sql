-- Create featured_sections table for dynamic section management
CREATE TABLE public.featured_sections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  section_name TEXT NOT NULL,
  title TEXT NOT NULL,
  collection_id UUID REFERENCES public.collections(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.featured_sections ENABLE ROW LEVEL SECURITY;

-- Create policies for featured_sections
CREATE POLICY "Admin can manage featured sections" 
ON public.featured_sections 
FOR ALL 
USING (true);

CREATE POLICY "Featured sections are viewable by everyone" 
ON public.featured_sections 
FOR SELECT 
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_featured_sections_updated_at
BEFORE UPDATE ON public.featured_sections
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default seminova section
INSERT INTO public.featured_sections (section_name, title, collection_id, is_active, sort_order)
SELECT 
  'seminova', 
  'Coleção Seminova', 
  c.id, 
  true, 
  0
FROM public.collections c 
WHERE c.name ILIKE '%seminova%' 
LIMIT 1;