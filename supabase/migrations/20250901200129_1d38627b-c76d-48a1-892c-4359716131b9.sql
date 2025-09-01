-- Add missing sections and fix sort_order and status
-- Add Header section
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active)
VALUES ('header', 'Header', 'header', 1, true);

-- Add Newsletter section  
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active)
VALUES ('newsletter', 'Newsletter', 'content', 9, true);

-- Add Footer section
INSERT INTO site_sections (section_key, section_title, section_type, sort_order, is_active)
VALUES ('footer', 'Rodapé', 'footer', 10, true);

-- Fix existing sections sort_order and status
-- Banner Promocional stays at 0
-- Header is now at 1
-- Navigation Menu should be at 2
UPDATE site_sections SET sort_order = 2 WHERE section_key = 'navigation_menu';

-- Hero should be at 3
UPDATE site_sections SET sort_order = 3 WHERE section_key = 'hero';

-- Depoimentos should be inactive
UPDATE site_sections SET is_active = false WHERE section_key = 'testimonials';

-- Seminovas stays at 4
-- Mais Procuradas stays at 5  
-- Top Marcas stays at 6
-- Depoimentos at 7 (now inactive)
-- Parceiros at 8 (inactive)
-- Newsletter at 9 (active)
-- Footer at 10 (active)