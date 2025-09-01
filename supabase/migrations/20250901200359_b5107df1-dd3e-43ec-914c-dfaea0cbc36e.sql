-- Add missing sections with available sort_order slots
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active)
VALUES 
  ('header', 'Header', 'header', 1, true),
  ('newsletter', 'Newsletter', 'content', 9, true),
  ('footer', 'Rodapé', 'footer', 10, true)
ON CONFLICT (section_key) DO NOTHING;

-- Update testimonials to be inactive as per user's list  
UPDATE site_sections SET is_active = false WHERE section_key = 'testimonials';