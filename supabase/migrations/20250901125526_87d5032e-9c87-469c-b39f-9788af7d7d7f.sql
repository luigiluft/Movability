-- Restaurar todas as seções essenciais com tipos corretos

-- Inserir seções principais usando tipos permitidos
INSERT INTO site_sections_new (section_key, section_title, section_type, sort_order, is_active) VALUES
('promotional_banner', 'Banner Promocional', 'content', 1, true),
('header', 'Cabeçalho', 'content', 2, true),
('hero', 'Seção Hero', 'hero', 3, true),
('most_requested', 'Mais Procurados', 'products', 4, true),
('top_brands', 'Principais Marcas', 'brands', 5, true),
('seminovas', 'Seminovas', 'products', 6, true),
('testimonial', 'Depoimentos', 'testimonial', 7, true),
('press', 'Imprensa', 'content', 8, true),
('affiliates', 'Afiliados', 'content', 9, true),
('newsletter', 'Newsletter', 'newsletter', 10, true),
('footer', 'Rodapé', 'footer', 11, true)
ON CONFLICT (section_key) DO UPDATE SET
section_title = EXCLUDED.section_title,
section_type = EXCLUDED.section_type,
sort_order = EXCLUDED.sort_order,
is_active = EXCLUDED.is_active;

-- Adicionar conteúdos para Banner Promocional
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, sort_order, is_required) VALUES
('promotional_banner', 'title', 'text', 'Texto do Banner', 'FRETE GRÁTIS para todo o Brasil a partir de R$ 299,90', 1, true),
('promotional_banner', 'background_color', 'text', 'Cor de Fundo', '#000000', 2, false),
('promotional_banner', 'text_color', 'text', 'Cor do Texto', '#ffffff', 3, false),
('promotional_banner', 'is_active', 'text', 'Ativo', 'true', 4, false)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Adicionar conteúdos para Header
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, sort_order, is_required) VALUES
('header', 'logo_url', 'text', 'Logo', '', 1, false),
('header', 'site_title', 'text', 'Nome do Site', 'Bike Shop', 2, true),
('header', 'phone', 'text', 'Telefone', '(11) 99999-9999', 3, false),
('header', 'email', 'text', 'E-mail', 'contato@bikeshop.com', 4, false)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Adicionar conteúdos para Top Brands
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, sort_order, is_required) VALUES
('top_brands', 'title', 'text', 'Título da Seção', 'Principais Marcas', 1, true),
('top_brands', 'subtitle', 'text', 'Subtítulo', 'Trabalhamos com as melhores marcas do mercado', 2, false),
('top_brands', 'show_logos', 'text', 'Mostrar Logos', 'true', 3, false)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Adicionar conteúdos para Testimonial
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, sort_order, is_required) VALUES
('testimonial', 'title', 'text', 'Título da Seção', 'Depoimentos', 1, true),
('testimonial', 'subtitle', 'text', 'Subtítulo', 'O que nossos clientes dizem', 2, false),
('testimonial', 'testimonial_1_name', 'text', 'Nome Cliente 1', 'João Silva', 3, false),
('testimonial', 'testimonial_1_text', 'text', 'Depoimento 1', 'Excelente atendimento e produtos de qualidade!', 4, false),
('testimonial', 'testimonial_2_name', 'text', 'Nome Cliente 2', 'Maria Santos', 5, false),
('testimonial', 'testimonial_2_text', 'text', 'Depoimento 2', 'Recomendo para todos os ciclistas!', 6, false)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Adicionar conteúdos para Press/Imprensa
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, sort_order, is_required) VALUES
('press', 'title', 'text', 'Título da Seção', 'Na Imprensa', 1, true),
('press', 'subtitle', 'text', 'Subtítulo', 'Veja o que falam sobre nós', 2, false),
('press', 'media_image', 'text', 'Imagem Principal', '', 3, false),
('press', 'description', 'text', 'Descrição', 'Somos destaque nas principais mídias especializadas em ciclismo', 4, false)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Adicionar conteúdos para Affiliates
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, sort_order, is_required) VALUES
('affiliates', 'title', 'text', 'Título da Seção', 'Seja um Afiliado', 1, true),
('affiliates', 'subtitle', 'text', 'Subtítulo', 'Faça parte da nossa rede', 2, false),
('affiliates', 'media_image', 'text', 'Imagem Principal', '', 3, false),
('affiliates', 'description', 'text', 'Descrição', 'Cadastre-se como afiliado e ganhe comissões', 4, false),
('affiliates', 'button_text', 'text', 'Texto do Botão', 'Cadastre-se', 5, false),
('affiliates', 'button_link', 'text', 'Link do Botão', '/afiliados', 6, false)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Adicionar conteúdos para Newsletter
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, sort_order, is_required) VALUES
('newsletter', 'title', 'text', 'Título', 'Receba nossas novidades', 1, true),
('newsletter', 'subtitle', 'text', 'Subtítulo', 'Cadastre-se e receba ofertas exclusivas', 2, false),
('newsletter', 'placeholder', 'text', 'Placeholder do E-mail', 'Seu melhor e-mail', 3, false),
('newsletter', 'button_text', 'text', 'Texto do Botão', 'Cadastrar', 4, false),
('newsletter', 'privacy_text', 'text', 'Texto de Privacidade', 'Seus dados estão seguros conosco', 5, false)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;

-- Adicionar conteúdos para Footer
INSERT INTO site_content_new (section_key, field_key, field_type, field_label, field_value, sort_order, is_required) VALUES
('footer', 'company_name', 'text', 'Nome da Empresa', 'Bike Shop', 1, true),
('footer', 'address', 'text', 'Endereço', 'Rua das Bikes, 123 São Paulo - SP', 2, false),
('footer', 'phone', 'text', 'Telefone', '(11) 99999-9999', 3, false),
('footer', 'email', 'text', 'E-mail', 'contato@bikeshop.com', 4, false),
('footer', 'instagram_url', 'text', 'Instagram', 'https://instagram.com/bikeshop', 5, false),
('footer', 'facebook_url', 'text', 'Facebook', 'https://facebook.com/bikeshop', 6, false),
('footer', 'whatsapp', 'text', 'WhatsApp', '11999999999', 7, false)
ON CONFLICT (section_key, field_key) DO UPDATE SET field_value = EXCLUDED.field_value;