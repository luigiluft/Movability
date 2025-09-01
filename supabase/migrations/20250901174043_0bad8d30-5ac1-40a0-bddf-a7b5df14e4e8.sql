-- Insert or update header configuration data
INSERT INTO site_content (key, value, section, is_active) VALUES
  ('logo_url', '', 'header', true),
  ('brand_name', 'Barcellos', 'header', true)
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  section = EXCLUDED.section,
  is_active = EXCLUDED.is_active,
  updated_at = now();