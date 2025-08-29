-- Add collection_id to hero_slides table for configurable collection links
ALTER TABLE public.hero_slides 
ADD COLUMN collection_id UUID REFERENCES public.collections(id);

-- Create index for better performance
CREATE INDEX idx_hero_slides_collection_id ON public.hero_slides(collection_id);

-- Update slide 5 to link to Seminovas collection if it exists
UPDATE public.hero_slides 
SET collection_id = (
  SELECT id FROM public.collections 
  WHERE LOWER(name) = 'seminovas' 
  LIMIT 1
)
WHERE sort_order = 4; -- slide 5 (0-indexed)