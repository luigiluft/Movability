-- Create missing site_content entries for newsletter section
INSERT INTO site_content (key, value, section, field_key, field_type, is_active) VALUES
('newsletter_main_title', 'Fique por dentro das novidades', 'newsletter', 'main_title', 'text', true),
('newsletter_subtitle', 'Receba primeiro as promoções exclusivas, lançamentos e dicas', 'newsletter', 'subtitle', 'text', true),
('newsletter_badge_text', 'Clube Exclusivo de Ciclistas', 'newsletter', 'badge_text', 'text', true),
('newsletter_email_placeholder', 'Digite seu melhor e-mail', 'newsletter', 'email_placeholder', 'text', true),
('newsletter_button_text', 'Quero me inscrever', 'newsletter', 'button_text', 'text', true),
('newsletter_privacy_text', 'Concordo em receber comunicações por email', 'newsletter', 'privacy_text', 'text', true),
('newsletter_privacy_link', '/privacidade', 'newsletter', 'privacy_link', 'text', true),
('newsletter_confirmation_text', 'Sem spam, apenas BIKES!', 'newsletter', 'confirmation_text', 'text', true),
('newsletter_success_message', 'Inscrição realizada com sucesso!', 'newsletter', 'success_message', 'text', true),
('newsletter_error_message', 'Erro ao processar inscrição. Tente novamente.', 'newsletter', 'error_message', 'text', true),
('newsletter_subscribers_count', '50k+', 'newsletter', 'subscribers_count', 'text', true),
('newsletter_satisfaction_rate', '98%', 'newsletter', 'satisfaction_rate', 'text', true),
('newsletter_spam_rate', '0', 'newsletter', 'spam_rate', 'text', true),
('newsletter_show_badge', 'true', 'newsletter', 'show_badge', 'boolean', true),
('newsletter_show_trust_badges', 'true', 'newsletter', 'show_trust_badges', 'boolean', true),
('newsletter_show_privacy', 'true', 'newsletter', 'show_privacy', 'boolean', true),
('newsletter_primary_color', '#6BA14A', 'newsletter', 'primary_color', 'color', true)
ON CONFLICT (key) DO UPDATE SET 
value = EXCLUDED.value,
updated_at = now();