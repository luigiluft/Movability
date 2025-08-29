-- Migrate data from old content management tables to new unified system
-- First, ensure all sections exist in site_sections_new
INSERT INTO site_sections_new (section_key, section_title, section_type, parent_section, sort_order, is_active)
SELECT DISTINCT 
    s.section_key,
    s.section_title,
    s.section_type,
    s.parent_section,
    s.sort_order,
    s.is_active
FROM site_sections s
ON CONFLICT (section_key) DO UPDATE SET
    section_title = EXCLUDED.section_title,
    section_type = EXCLUDED.section_type,
    parent_section = EXCLUDED.parent_section,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

-- Migrate content field definitions
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, is_required, sort_order)
SELECT 
    s.section_key,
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
ON CONFLICT (section_key, field_key) DO UPDATE SET
    field_type = EXCLUDED.field_type,
    field_label = EXCLUDED.field_label,
    field_value = EXCLUDED.field_value,
    field_description = EXCLUDED.field_description,
    is_required = EXCLUDED.is_required,
    sort_order = EXCLUDED.sort_order;