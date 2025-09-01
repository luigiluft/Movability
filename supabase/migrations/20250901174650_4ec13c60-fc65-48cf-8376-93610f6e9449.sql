-- Insert default site sections for the homepage
INSERT INTO site_sections (section_key, section_title, section_type, is_active, sort_order) VALUES
  ('most_requested', 'Mais Procuradas', 'products', true, 1),
  ('seminovas', 'Seminovas', 'products', true, 2),
  ('top_brands', 'Top Marcas', 'brands', true, 3),
  ('testimonials', 'Depoimentos', 'testimonials', true, 4),
  ('affiliates', 'Parceiros', 'affiliates', true, 5)
ON CONFLICT (section_key) DO UPDATE SET
  section_title = EXCLUDED.section_title,
  section_type = EXCLUDED.section_type,
  sort_order = EXCLUDED.sort_order,
  updated_at = now();