-- Add Seminovas section to site customization
INSERT INTO site_sections_new (section_key, section_title, section_type, is_active, sort_order) 
VALUES ('seminovas', 'Coleção Seminova', 'content', true, 5)
ON CONFLICT (section_key) DO NOTHING;

-- Add content fields for Seminovas section
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, is_required, sort_order)
VALUES 
  ('seminovas', 'title', 'text', 'Título da Seção', 'Coleção Seminova', 'Título principal da seção de seminovas', true, 1),
  ('seminovas', 'subtitle', 'text', 'Subtítulo', '', 'Subtítulo opcional da seção', false, 2),
  ('seminovas', 'button_text', 'text', 'Texto do Botão', 'Ver Todas', 'Texto do botão para ver todos os produtos', false, 3),
  ('seminovas', 'background_color', 'color', 'Cor de Fundo', '#f8f9fa', 'Cor de fundo da seção', false, 4)
ON CONFLICT (section_key, field_key) DO NOTHING;