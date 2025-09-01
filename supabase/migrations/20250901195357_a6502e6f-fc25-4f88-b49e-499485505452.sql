-- Temporarily shift all existing sort_order values to avoid conflicts
UPDATE site_sections SET sort_order = sort_order + 100 WHERE sort_order >= 0;

-- Insert new sections with proper sort_order
INSERT INTO site_sections (section_key, section_title, section_type, is_active, sort_order)
VALUES 
  ('promotional_banner', 'Banner Promocional', 'promotional_banner', true, 0),
  ('hero', 'Seção Hero', 'hero', true, 2),
  ('navigation_menu', 'Menu de Navegação', 'navigation_menu', true, 3)
ON CONFLICT (section_key) DO UPDATE SET
  sort_order = EXCLUDED.sort_order,
  section_title = EXCLUDED.section_title;

-- Update existing sections with correct sort_order
UPDATE site_sections SET sort_order = 4 WHERE section_key = 'seminovas';
UPDATE site_sections SET sort_order = 5 WHERE section_key = 'most_requested';
UPDATE site_sections SET sort_order = 6 WHERE section_key = 'top_brands';
UPDATE site_sections SET sort_order = 7 WHERE section_key = 'testimonials';
UPDATE site_sections SET sort_order = 8 WHERE section_key = 'affiliates';

-- Remove any sections that are still at high sort_order values (cleanup)
DELETE FROM site_sections WHERE sort_order > 50;

-- Ensure newsletter is not in dynamic sections (it stays fixed at bottom)
UPDATE site_sections SET is_active = false WHERE section_key = 'newsletter';