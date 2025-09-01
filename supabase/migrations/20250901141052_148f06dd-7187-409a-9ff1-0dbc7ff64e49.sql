-- Fix corrupted search placeholder value
UPDATE site_content_new 
SET field_value = 'O que você está procurando?' 
WHERE section_key = 'header' AND field_key = 'search_placeholder';

-- Disable unnecessary press section
UPDATE site_sections_new 
SET is_active = false 
WHERE section_key = 'press';