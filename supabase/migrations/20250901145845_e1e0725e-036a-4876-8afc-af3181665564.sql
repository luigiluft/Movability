-- Migrate all content from site_content_new to site_content
-- First, migrate draft content that doesn't exist in published
INSERT INTO site_content (
  key,
  value,
  field_key,
  field_type, 
  description,
  section,
  section_id,
  is_active,
  media_url,
  link_url,
  alt_text
)
SELECT 
  CONCAT(section_key, '_', field_key) as key,
  COALESCE(field_value, '') as value,
  field_key,
  field_type,
  field_description as description,
  section_key as section,
  NULL as section_id,
  true as is_active,
  NULL as media_url,
  NULL as link_url,
  NULL as alt_text
FROM site_content_new scn
WHERE NOT EXISTS (
  SELECT 1 FROM site_content sc 
  WHERE sc.key = CONCAT(scn.section_key, '_', scn.field_key)
);

-- Update existing content with draft values where they exist
UPDATE site_content 
SET 
  value = scn.field_value,
  field_type = scn.field_type,
  description = scn.field_description,
  updated_at = now()
FROM site_content_new scn
WHERE site_content.key = CONCAT(scn.section_key, '_', scn.field_key)
  AND scn.field_value IS NOT NULL
  AND scn.field_value != '';

-- Also handle promotional banner content
INSERT INTO site_content (
  key,
  value,
  field_key,
  field_type,
  description,
  section,
  is_active
)
SELECT 
  CONCAT('promotional_banner_', field_key) as key,
  COALESCE(field_value, '') as value,
  field_key,
  field_type,
  field_description as description,
  'promotional_banner' as section,
  true as is_active
FROM site_content_new 
WHERE section_key = 'promotional_banner'
  AND NOT EXISTS (
    SELECT 1 FROM site_content sc 
    WHERE sc.key = CONCAT('promotional_banner_', site_content_new.field_key)
  );

-- Clean up: Drop the draft tables
DROP TABLE IF EXISTS site_content_new;
DROP TABLE IF EXISTS site_sections_new;