-- Remove non-functional sections and their content
DELETE FROM site_content_new WHERE section_key IN ('header', 'footer', 'newsletter', 'top_brands', 'testimonial');

DELETE FROM site_sections_new WHERE section_key IN ('header', 'footer', 'newsletter', 'top_brands', 'testimonial');