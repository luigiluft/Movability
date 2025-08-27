-- Create storage bucket for hero images
INSERT INTO storage.buckets (id, name, public) VALUES ('hero-images', 'hero-images', true);

-- Create RLS policies for hero images bucket
CREATE POLICY "Anyone can view hero images" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'hero-images');

CREATE POLICY "Admin can upload hero images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'hero-images');

CREATE POLICY "Admin can update hero images" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'hero-images');

CREATE POLICY "Admin can delete hero images" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'hero-images');