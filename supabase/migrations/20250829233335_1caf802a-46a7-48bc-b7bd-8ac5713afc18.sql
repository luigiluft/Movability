-- Fixed migration: Map section types correctly from old to new system
-- Clean up any existing bad data first
DELETE FROM site_sections_new WHERE section_type NOT IN ('content', 'hero', 'products', 'brands', 'testimonial', 'newsletter');

-- Ensure we have the core sections in the correct order
INSERT INTO site_sections_new (section_key, section_title, section_type, sort_order, is_active)
VALUES 
  ('header', 'Cabeçalho', 'content', 1, true),
  ('hero', 'Hero Section', 'hero', 2, true),
  ('most_requested', 'Mais Solicitados', 'products', 3, true),
  ('top_brands', 'Top Marcas', 'brands', 4, true),
  ('testimonial', 'Depoimento', 'testimonial', 5, true),
  ('newsletter', 'Newsletter', 'newsletter', 6, true),
  ('footer', 'Rodapé', 'content', 7, true)
ON CONFLICT (section_key) DO UPDATE SET
  section_title = EXCLUDED.section_title,
  section_type = EXCLUDED.section_type,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active;

-- Migrate content from old tables, mapping section types properly
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, is_required, sort_order)
SELECT 
    CASE 
        WHEN s.section_type = 'header' THEN 'header'
        WHEN s.section_type = 'hero' THEN 'hero'
        WHEN s.section_type = 'content' THEN s.section_key
        WHEN s.section_type = 'footer' THEN 'footer'
        ELSE s.section_key
    END as section_key,
    f.field_key,
    f.field_type,
    f.field_label,
    COALESCE(c.value, '') as field_value,
    f.field_description,
    f.is_required,
    f.sort_order
FROM site_content_fields f
JOIN site_sections s ON f.section_id = s.id
LEFT JOIN site_content c ON c.section_id = f.section_id AND c.field_key = f.field_key
WHERE s.section_key IN ('header', 'hero', 'footer', 'newsletter', 'testimonial', 'most_requested', 'top_brands')
ON CONFLICT (section_key, field_key) DO UPDATE SET
    field_type = EXCLUDED.field_type,
    field_label = EXCLUDED.field_label,
    field_value = EXCLUDED.field_value,
    field_description = EXCLUDED.field_description,
    is_required = EXCLUDED.is_required,
    sort_order = EXCLUDED.sort_order;