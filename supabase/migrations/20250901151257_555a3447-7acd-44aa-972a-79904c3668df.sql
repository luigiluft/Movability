-- Fix section ordering by normalizing sort_order values
-- Set unique, sequential sort_order values for each section

-- Header sections
UPDATE site_sections SET sort_order = 10 WHERE section_key = 'header';
UPDATE site_sections SET sort_order = 11 WHERE section_key = 'header.banner';
UPDATE site_sections SET sort_order = 12 WHERE section_key = 'header.logo';
UPDATE site_sections SET sort_order = 13 WHERE section_key = 'header.navigation';
UPDATE site_sections SET sort_order = 14 WHERE section_key = 'navigation_menu';
UPDATE site_sections SET sort_order = 15 WHERE section_key = 'promotional_banner';

-- Main content sections
UPDATE site_sections SET sort_order = 20 WHERE section_key = 'homepage';
UPDATE site_sections SET sort_order = 21 WHERE section_key = 'hero';
UPDATE site_sections SET sort_order = 22 WHERE section_key = 'most_requested';
UPDATE site_sections SET sort_order = 23 WHERE section_key = 'seminovas';
UPDATE site_sections SET sort_order = 24 WHERE section_key = 'top_brands';
UPDATE site_sections SET sort_order = 25 WHERE section_key = 'homepage.brands';
UPDATE site_sections SET sort_order = 26 WHERE section_key = 'testimonial';
UPDATE site_sections SET sort_order = 27 WHERE section_key = 'affiliates';
UPDATE site_sections SET sort_order = 28 WHERE section_key = 'newsletter';
UPDATE site_sections SET sort_order = 29 WHERE section_key = 'homepage.newsletter';

-- Footer sections
UPDATE site_sections SET sort_order = 30 WHERE section_key = 'footer';
UPDATE site_sections SET sort_order = 31 WHERE section_key = 'footer.contact';
UPDATE site_sections SET sort_order = 32 WHERE section_key = 'footer.social';
UPDATE site_sections SET sort_order = 33 WHERE section_key = 'footer.links';
UPDATE site_sections SET sort_order = 34 WHERE section_key = 'footer.copyright';

-- Fix search placeholder content (remove empty spaces)
UPDATE site_content 
SET value = 'Buscar produtos...' 
WHERE (field_key = 'search_placeholder' OR key LIKE '%search_placeholder%') 
  AND (value = '' OR value = ' ' OR value IS NULL OR TRIM(value) = '');

-- Ensure we have a proper search placeholder if none exists
INSERT INTO site_content (section, field_key, key, value, field_type, is_active)
SELECT 'header', 'search_placeholder', 'header.search_placeholder', 'Buscar produtos...', 'text', true
WHERE NOT EXISTS (
  SELECT 1 FROM site_content 
  WHERE section = 'header' AND field_key = 'search_placeholder'
);