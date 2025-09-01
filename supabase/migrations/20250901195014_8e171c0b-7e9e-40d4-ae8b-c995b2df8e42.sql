-- Fix section ordering using temporary values to avoid conflicts
-- First, set all to negative temporary values
UPDATE site_sections SET sort_order = -1 WHERE section_key = 'header';
UPDATE site_sections SET sort_order = -2 WHERE section_key = 'hero'; 
UPDATE site_sections SET sort_order = -3 WHERE section_key = 'promotional_banner';
UPDATE site_sections SET sort_order = -4 WHERE section_key = 'navigation_menu';
UPDATE site_sections SET sort_order = -5 WHERE section_key = 'seminovas';
UPDATE site_sections SET sort_order = -6 WHERE section_key = 'most_requested';
UPDATE site_sections SET sort_order = -7 WHERE section_key = 'top_brands';
UPDATE site_sections SET sort_order = -8 WHERE section_key = 'testimonials';
UPDATE site_sections SET sort_order = -9 WHERE section_key = 'affiliates';
UPDATE site_sections SET sort_order = -10 WHERE section_key = 'newsletter';
UPDATE site_sections SET sort_order = -11 WHERE section_key = 'footer';

-- Now set final positive values
UPDATE site_sections SET sort_order = 0 WHERE section_key = 'header';
UPDATE site_sections SET sort_order = 1 WHERE section_key = 'hero'; 
UPDATE site_sections SET sort_order = 2 WHERE section_key = 'promotional_banner';
UPDATE site_sections SET sort_order = 3 WHERE section_key = 'navigation_menu';
UPDATE site_sections SET sort_order = 4 WHERE section_key = 'seminovas';
UPDATE site_sections SET sort_order = 5 WHERE section_key = 'most_requested';
UPDATE site_sections SET sort_order = 6 WHERE section_key = 'top_brands';
UPDATE site_sections SET sort_order = 7 WHERE section_key = 'testimonials';
UPDATE site_sections SET sort_order = 8 WHERE section_key = 'affiliates';
UPDATE site_sections SET sort_order = 9 WHERE section_key = 'newsletter';
UPDATE site_sections SET sort_order = 10 WHERE section_key = 'footer';