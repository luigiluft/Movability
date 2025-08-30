-- Insert default sections and content fields for site customization

-- Insert site sections
INSERT INTO site_sections_new (section_key, section_title, section_type, is_active, sort_order) 
VALUES 
  ('header', 'Cabeçalho', 'content', true, 1),
  ('hero', 'Seção Principal', 'hero', true, 2),
  ('most_requested', 'Mais Solicitados', 'products', true, 3),
  ('seminovas', 'Coleção Seminova', 'products', true, 4),
  ('top_brands', 'Top Marcas', 'content', true, 5),
  ('testimonial', 'Depoimento', 'content', true, 6),
  ('newsletter', 'Newsletter', 'content', true, 7),
  ('footer', 'Rodapé', 'content', true, 8)
ON CONFLICT (section_key) DO UPDATE SET
  section_title = EXCLUDED.section_title,
  section_type = EXCLUDED.section_type,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;

-- Insert content fields for each section
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, field_description, is_required, sort_order)
VALUES
  -- Most Requested Section
  ('most_requested', 'title', 'text', 'Título da Seção', 'Mais Solicitados', 'Título principal da seção', true, 1),
  ('most_requested', 'button_text', 'text', 'Texto do Botão', 'Ver Todas as Bikes', 'Texto do botão de ver mais', false, 2),
  ('most_requested', 'collection_id', 'text', 'ID da Coleção', '', 'ID da coleção a exibir (opcional)', false, 3),
  
  -- Seminovas Section
  ('seminovas', 'title', 'text', 'Título da Seção', 'Coleção Seminova', 'Título principal da seção', true, 1),
  ('seminovas', 'button_text', 'text', 'Texto do Botão', 'Ver Todas', 'Texto do botão de ver mais', false, 2),
  ('seminovas', 'button_link', 'text', 'Link do Botão', '/seminovas', 'URL de destino do botão', false, 3),
  ('seminovas', 'collection_id', 'text', 'ID da Coleção', '', 'ID da coleção seminova a exibir', false, 4),
  ('seminovas', 'benefit_1_title', 'text', 'Benefício 1 - Título', 'Revisão Completa', 'Título do primeiro benefício', false, 5),
  ('seminovas', 'benefit_1_description', 'text', 'Benefício 1 - Descrição', 'Todas as bikes passam por inspeção técnica de 67 pontos', 'Descrição do primeiro benefício', false, 6),
  ('seminovas', 'benefit_2_title', 'text', 'Benefício 2 - Título', 'Garantia de 6 Meses', 'Título do segundo benefício', false, 7),
  ('seminovas', 'benefit_2_description', 'text', 'Benefício 2 - Descrição', 'Confiança total com garantia estendida', 'Descrição do segundo benefício', false, 8),
  ('seminovas', 'benefit_3_title', 'text', 'Benefício 3 - Título', 'Parcelamento', 'Título do terceiro benefício', false, 9),
  ('seminovas', 'benefit_3_description', 'text', 'Benefício 3 - Descrição', 'Até 12x sem juros no cartão', 'Descrição do terceiro benefício', false, 10),
  
  -- Top Brands Section
  ('top_brands', 'title', 'text', 'Título da Seção', 'Top Marcas', 'Título principal da seção', true, 1),
  
  -- Testimonial Section
  ('testimonial', 'subtitle', 'text', 'Subtítulo', 'NA IMPRENSA', 'Subtítulo acima da citação', false, 1),
  ('testimonial', 'quote', 'textarea', 'Citação', 'Para dar confiança aos compradores, a Barcellos também inspeciona, testa e autentica cada bike que passa por aqui. No "Programa de Certificação" do site, um mecânico do WorldTour examina cada bicicleta.', 'Texto principal da citação', true, 2),
  ('testimonial', 'author', 'text', 'Autor', 'Bikerumor.com', 'Autor da citação', true, 3),
  
  -- Newsletter Section
  ('newsletter', 'title', 'text', 'Título', 'Newsletter', 'Título da seção de newsletter', false, 1),
  ('newsletter', 'subtitle', 'text', 'Subtítulo', 'Receba ofertas exclusivas', 'Subtítulo da newsletter', false, 2),
  ('newsletter', 'button_text', 'text', 'Texto do Botão', 'Inscrever-se', 'Texto do botão de inscrição', false, 3),
  ('newsletter', 'privacy_text', 'text', 'Texto de Privacidade', 'Não enviamos spam', 'Texto sobre privacidade', false, 4)

ON CONFLICT (section_key, field_key) DO UPDATE SET
  field_type = EXCLUDED.field_type,
  field_label = EXCLUDED.field_label,
  field_value = EXCLUDED.field_value,
  field_description = EXCLUDED.field_description,
  is_required = EXCLUDED.is_required,
  sort_order = EXCLUDED.sort_order;