import { Instagram, Youtube, Linkedin, Mail, Shield, CheckCircle, Users, Star, Phone, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import Logo from "./Logo";
import { useCMSContentDual } from '@/hooks/useCMSContentDual';
import { useContentSync } from '@/hooks/useContentSync';

const Footer = () => {
  // Load footer content from CMS
  const { getSectionContent } = useCMSContentDual('footer');
  
  // Enable content synchronization
  useContentSync({ enableRealTime: true });

  // Get footer data with fallbacks
  const footerData = {
    // Company Information
    company_description: getSectionContent('footer', 'company_description', 'Há mais de 10 anos conectando pessoas ao mundo do ciclismo.'),
    company_phone: getSectionContent('footer', 'company_phone', '(11) 99999-9999'),
    company_address: getSectionContent('footer', 'company_address', 'Rua das Bicicletas, 123 - Centro, São Paulo - SP'),
    company_hours: getSectionContent('footer', 'company_hours', 'Segunda a Sexta: 9h às 18h | Sábado: 9h às 17h | Domingo: 10h às 16h'),

    // Social Media
    instagram_url: getSectionContent('footer', 'instagram_url', ''),
    youtube_url: getSectionContent('footer', 'youtube_url', ''),
    linkedin_url: getSectionContent('footer', 'linkedin_url', ''),

    // Newsletter
    newsletter_title: getSectionContent('footer', 'newsletter_title', 'Newsletter'),
    newsletter_description: getSectionContent('footer', 'newsletter_description', 'Receba dicas exclusivas e novidades'),
    newsletter_button_text: getSectionContent('footer', 'newsletter_button_text', 'Inscrever-se'),
    newsletter_terms_text: getSectionContent('footer', 'newsletter_terms_text', 'Aceito receber comunicações por email'),

    // Copyright
    copyright_text: getSectionContent('footer', 'copyright_text', '© 2025 Bike Store. Todos os direitos reservados.'),
    privacy_policy_text: getSectionContent('footer', 'privacy_policy_text', 'Política de Privacidade'),
    terms_of_use_text: getSectionContent('footer', 'terms_of_use_text', 'Termos de Uso'),
    cookies_text: getSectionContent('footer', 'cookies_text', 'Cookies'),

    // Top Brands
    brand_1: getSectionContent('footer', 'brand_1', 'BMC'),
    brand_2: getSectionContent('footer', 'brand_2', 'Bianchi'),
    brand_3: getSectionContent('footer', 'brand_3', 'Wilier'),
    brand_4: getSectionContent('footer', 'brand_4', 'Giant'),
    brand_5: getSectionContent('footer', 'brand_5', 'Scott'),
    brand_6: getSectionContent('footer', 'brand_6', 'Pinarello'),

    // Top Categories
    category_1: getSectionContent('footer', 'category_1', 'Speed'),
    category_2: getSectionContent('footer', 'category_2', 'MTB'),
    category_3: getSectionContent('footer', 'category_3', 'Gravel'),
    category_4: getSectionContent('footer', 'category_4', 'E-Bike'),
    category_5: getSectionContent('footer', 'category_5', 'Componentes'),
    category_6: getSectionContent('footer', 'category_6', 'Acessórios'),

    // Price Ranges
    price_range_1: getSectionContent('footer', 'price_range_1', 'Econômicas'),
    price_range_2: getSectionContent('footer', 'price_range_2', 'Intermediárias'),
    price_range_3: getSectionContent('footer', 'price_range_3', 'Alto Padrão'),
    price_range_4: getSectionContent('footer', 'price_range_4', 'Premium'),

    // Navigation Links
    buy_link_1_text: getSectionContent('footer', 'buy_link_1_text', 'Como Comprar'),
    buy_link_1_url: getSectionContent('footer', 'buy_link_1_url', '/como-comprar'),
    buy_link_2_text: getSectionContent('footer', 'buy_link_2_text', 'Processo de Verificação'),
    buy_link_2_url: getSectionContent('footer', 'buy_link_2_url', '/processo-verificacao'),
    buy_link_3_text: getSectionContent('footer', 'buy_link_3_text', 'Como Enviamos'),
    buy_link_3_url: getSectionContent('footer', 'buy_link_3_url', '/como-enviamos'),
    buy_link_4_text: getSectionContent('footer', 'buy_link_4_text', 'Serviços Especializados'),
    buy_link_4_url: getSectionContent('footer', 'buy_link_4_url', '/servicos-especializados'),
    buy_link_5_text: getSectionContent('footer', 'buy_link_5_text', 'Perguntas Frequentes'),
    buy_link_5_url: getSectionContent('footer', 'buy_link_5_url', '/suporte'),

    about_link_1_text: getSectionContent('footer', 'about_link_1_text', 'Sobre Nós'),
    about_link_1_url: getSectionContent('footer', 'about_link_1_url', '/sobre'),
    about_link_2_text: getSectionContent('footer', 'about_link_2_text', 'Por que Escolher a Gente'),
    about_link_2_url: getSectionContent('footer', 'about_link_2_url', '/por-que-escolher'),
    about_link_3_text: getSectionContent('footer', 'about_link_3_text', 'Trabalhe Conosco'),
    about_link_3_url: getSectionContent('footer', 'about_link_3_url', '/trabalhe-conosco'),
    about_link_4_text: getSectionContent('footer', 'about_link_4_text', 'Revista e Blog'),
    about_link_4_url: getSectionContent('footer', 'about_link_4_url', '/blog'),

    support_link_1_text: getSectionContent('footer', 'support_link_1_text', 'Termos de Serviço'),
    support_link_1_url: getSectionContent('footer', 'support_link_1_url', '/termos-de-servico'),
    support_link_2_text: getSectionContent('footer', 'support_link_2_text', 'Suporte'),
    support_link_2_url: getSectionContent('footer', 'support_link_2_url', '/suporte'),
    support_link_3_text: getSectionContent('footer', 'support_link_3_text', 'Contate-nos'),
    support_link_3_url: getSectionContent('footer', 'support_link_3_url', '/contato'),
    support_link_4_text: getSectionContent('footer', 'support_link_4_text', 'Central de Ajuda'),
    support_link_4_url: getSectionContent('footer', 'support_link_4_url', '/central-de-ajuda'),
    support_link_5_text: getSectionContent('footer', 'support_link_5_text', 'Encontrar sua bike'),
    support_link_5_url: getSectionContent('footer', 'support_link_5_url', '/encontrar-sua-bike'),
    support_link_6_text: getSectionContent('footer', 'support_link_6_text', 'Guia de tamanhos'),
    support_link_6_url: getSectionContent('footer', 'support_link_6_url', '/suporte#guia-de-tamanhos'),

    quick_link_1_text: getSectionContent('footer', 'quick_link_1_text', 'Ofertas do dia'),
    quick_link_1_url: getSectionContent('footer', 'quick_link_1_url', '/busca?filter=ofertas'),
    quick_link_2_text: getSectionContent('footer', 'quick_link_2_text', 'Lançamentos'),
    quick_link_2_url: getSectionContent('footer', 'quick_link_2_url', '/busca?filter=novos'),
    quick_link_3_text: getSectionContent('footer', 'quick_link_3_text', 'Mais vendidos'),
    quick_link_3_url: getSectionContent('footer', 'quick_link_3_url', '/busca?sort=populares'),
    quick_link_4_text: getSectionContent('footer', 'quick_link_4_text', 'Avaliações'),
    quick_link_4_url: getSectionContent('footer', 'quick_link_4_url', '/busca?filter=avaliados'),
  };

  return (
    <footer className="bg-gradient-to-b from-muted/20 to-muted/40 text-foreground border-t border-border/50">
      {/* Newsletter Section */}
      <div className="bg-gradient-to-r from-primary/5 via-primary/3 to-accent/5 border-b border-border/30">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Newsletter Header */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-3 bg-primary/10 rounded-full px-6 py-3 shadow-sm">
                <Mail className="w-5 h-5 text-primary" />
                <span className="text-primary font-semibold">Newsletter Exclusiva</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                {footerData.newsletter_title}
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                {footerData.newsletter_description}
              </p>
            </div>

            {/* Newsletter Form */}
            <div className="max-w-lg mx-auto space-y-4">
              <div className="flex gap-3">
                <Input
                  type="email"
                  placeholder="Seu melhor e-mail"
                  className="flex-1 h-12 bg-background/80 backdrop-blur-sm border-border/50 focus:border-primary shadow-sm"
                />
                <Button className="h-12 px-8 shadow-lg hover:shadow-xl transition-all duration-300 group">
                  {footerData.newsletter_button_text}
                  <Mail className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Checkbox id="newsletter-terms" />
                <Label htmlFor="newsletter-terms" className="leading-tight">
                  {footerData.newsletter_terms_text}
                </Label>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-border/20">
              <div className="flex items-center justify-center gap-3 text-muted-foreground">
                <Users className="w-5 h-5 text-primary" />
                <span className="font-medium">50k+ Ciclistas Inscritos</span>
              </div>
              <div className="flex items-center justify-center gap-3 text-muted-foreground">
                <Star className="w-5 h-5 text-accent" />
                <span className="font-medium">98% de Satisfação</span>
              </div>
              <div className="flex items-center justify-center gap-3 text-muted-foreground">
                <Shield className="w-5 h-5 text-primary" />
                <span className="font-medium">0% Spam Garantido</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Company Info - Expanded */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <Logo className="h-10 w-auto text-primary" />
              <p className="text-muted-foreground text-base leading-relaxed">
                {footerData.company_description}
              </p>
            </div>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                <Phone className="w-4 h-4" />
                <span className="text-sm">{footerData.company_phone}</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{footerData.company_address}</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                <Clock className="w-4 h-4" />
                <span className="text-sm">{footerData.company_hours}</span>
              </div>
            </div>

            {/* Social Media - Enhanced */}
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground">Nos siga nas redes!</h4>
              <div className="flex space-x-4">
                {footerData.instagram_url && (
                  <a href={footerData.instagram_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-muted/50 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 group">
                    <Instagram className="h-5 w-5 group-hover:scale-110 transition-transform" />
                  </a>
                )}
                {footerData.youtube_url && (
                  <a href={footerData.youtube_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-muted/50 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 group">
                    <Youtube className="h-5 w-5 group-hover:scale-110 transition-transform" />
                  </a>
                )}
                {footerData.linkedin_url && (
                  <a href={footerData.linkedin_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-muted/50 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 group">
                    <Linkedin className="h-5 w-5 group-hover:scale-110 transition-transform" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Sections */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Navegação</h3>
            
            {/* Comprar Section */}
            {footerData.buy_link_1_text && (
              <div>
                <h4 className="font-medium mb-3">Comprar</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {footerData.buy_link_1_text && <li><a href={footerData.buy_link_1_url} className="hover:text-foreground transition-colors">{footerData.buy_link_1_text}</a></li>}
                  {footerData.buy_link_2_text && <li><a href={footerData.buy_link_2_url} className="hover:text-foreground transition-colors">{footerData.buy_link_2_text}</a></li>}
                  {footerData.buy_link_3_text && <li><a href={footerData.buy_link_3_url} className="hover:text-foreground transition-colors">{footerData.buy_link_3_text}</a></li>}
                  {footerData.buy_link_4_text && <li><a href={footerData.buy_link_4_url} className="hover:text-foreground transition-colors">{footerData.buy_link_4_text}</a></li>}
                  {footerData.buy_link_5_text && <li><a href={footerData.buy_link_5_url} className="hover:text-foreground transition-colors">{footerData.buy_link_5_text}</a></li>}
                </ul>
              </div>
            )}

            {/* Sobre Nós Section */}
            {footerData.about_link_1_text && (
              <div>
                <h4 className="font-medium mb-3">Sobre nós</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {footerData.about_link_1_text && <li><a href={footerData.about_link_1_url} className="hover:text-foreground transition-colors">{footerData.about_link_1_text}</a></li>}
                  {footerData.about_link_2_text && <li><a href={footerData.about_link_2_url} className="hover:text-foreground transition-colors">{footerData.about_link_2_text}</a></li>}
                  {footerData.about_link_3_text && <li><a href={footerData.about_link_3_url} className="hover:text-foreground transition-colors">{footerData.about_link_3_text}</a></li>}
                  {footerData.about_link_4_text && <li><a href={footerData.about_link_4_url} className="hover:text-foreground transition-colors">{footerData.about_link_4_text}</a></li>}
                </ul>
              </div>
            )}

            {/* Suporte Section */}
            {footerData.support_link_1_text && (
              <div>
                <h4 className="font-medium mb-3">Suporte</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {footerData.support_link_1_text && <li><a href={footerData.support_link_1_url} className="hover:text-foreground transition-colors">{footerData.support_link_1_text}</a></li>}
                  {footerData.support_link_2_text && <li><a href={footerData.support_link_2_url} className="hover:text-foreground transition-colors">{footerData.support_link_2_text}</a></li>}
                  {footerData.support_link_3_text && <li><a href={footerData.support_link_3_url} className="hover:text-foreground transition-colors">{footerData.support_link_3_text}</a></li>}
                  {footerData.support_link_4_text && <li><a href={footerData.support_link_4_url} className="hover:text-foreground transition-colors">{footerData.support_link_4_text}</a></li>}
                  {footerData.support_link_5_text && <li><a href={footerData.support_link_5_url} className="hover:text-foreground transition-colors">{footerData.support_link_5_text}</a></li>}
                  {footerData.support_link_6_text && <li><a href={footerData.support_link_6_url} className="hover:text-foreground transition-colors">{footerData.support_link_6_text}</a></li>}
                </ul>
              </div>
            )}

            {/* Links Rápidos Section */}
            {footerData.quick_link_1_text && (
              <div>
                <h4 className="font-medium mb-3">Links Rápidos</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {footerData.quick_link_1_text && <li><a href={footerData.quick_link_1_url} className="hover:text-foreground transition-colors">{footerData.quick_link_1_text}</a></li>}
                  {footerData.quick_link_2_text && <li><a href={footerData.quick_link_2_url} className="hover:text-foreground transition-colors">{footerData.quick_link_2_text}</a></li>}
                  {footerData.quick_link_3_text && <li><a href={footerData.quick_link_3_url} className="hover:text-foreground transition-colors">{footerData.quick_link_3_text}</a></li>}
                  {footerData.quick_link_4_text && <li><a href={footerData.quick_link_4_url} className="hover:text-foreground transition-colors">{footerData.quick_link_4_text}</a></li>}
                </ul>
              </div>
            )}
          </div>

          {/* Top Brands Section */}
          <div>
            <h4 className="font-medium mb-3">Top Marcas</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {footerData.brand_1 && <li><a href={`/busca?vendor=${encodeURIComponent(footerData.brand_1)}`} className="hover:text-foreground transition-colors">{footerData.brand_1}</a></li>}
              {footerData.brand_2 && <li><a href={`/busca?vendor=${encodeURIComponent(footerData.brand_2)}`} className="hover:text-foreground transition-colors">{footerData.brand_2}</a></li>}
              {footerData.brand_3 && <li><a href={`/busca?vendor=${encodeURIComponent(footerData.brand_3)}`} className="hover:text-foreground transition-colors">{footerData.brand_3}</a></li>}
              {footerData.brand_4 && <li><a href={`/busca?vendor=${encodeURIComponent(footerData.brand_4)}`} className="hover:text-foreground transition-colors">{footerData.brand_4}</a></li>}
              {footerData.brand_5 && <li><a href={`/busca?vendor=${encodeURIComponent(footerData.brand_5)}`} className="hover:text-foreground transition-colors">{footerData.brand_5}</a></li>}
              {footerData.brand_6 && <li><a href={`/busca?vendor=${encodeURIComponent(footerData.brand_6)}`} className="hover:text-foreground transition-colors">{footerData.brand_6}</a></li>}
            </ul>
          </div>

          {/* Top Categories Section */}
          <div>
            <h4 className="font-medium mb-3">Top Categorias</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {footerData.category_1 && <li><a href={`/collection/${footerData.category_1.toLowerCase()}`} className="hover:text-foreground transition-colors">{footerData.category_1}</a></li>}
              {footerData.category_2 && <li><a href={`/collection/${footerData.category_2.toLowerCase()}`} className="hover:text-foreground transition-colors">{footerData.category_2}</a></li>}
              {footerData.category_3 && <li><a href={`/collection/${footerData.category_3.toLowerCase()}`} className="hover:text-foreground transition-colors">{footerData.category_3}</a></li>}
              {footerData.category_4 && <li><a href={`/collection/${footerData.category_4.toLowerCase()}`} className="hover:text-foreground transition-colors">{footerData.category_4}</a></li>}
              {footerData.category_5 && <li><a href={`/collection/${footerData.category_5.toLowerCase()}`} className="hover:text-foreground transition-colors">{footerData.category_5}</a></li>}
              {footerData.category_6 && <li><a href={`/collection/${footerData.category_6.toLowerCase()}`} className="hover:text-foreground transition-colors">{footerData.category_6}</a></li>}
            </ul>
          </div>

          {/* Price Ranges Section */}
          <div>
            <h4 className="font-medium mb-3">Faixas de Preço</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {footerData.price_range_1 && <li><a href={`/busca?price=0-500`} className="hover:text-foreground transition-colors">{footerData.price_range_1}</a></li>}
              {footerData.price_range_2 && <li><a href={`/busca?price=500-1500`} className="hover:text-foreground transition-colors">{footerData.price_range_2}</a></li>}
              {footerData.price_range_3 && <li><a href={`/busca?price=1500-5000`} className="hover:text-foreground transition-colors">{footerData.price_range_3}</a></li>}
              {footerData.price_range_4 && <li><a href={`/busca?price=5000-999999`} className="hover:text-foreground transition-colors">{footerData.price_range_4}</a></li>}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-border/50 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <p className="text-sm text-muted-foreground">
              {footerData.copyright_text}
            </p>
          </div>
          <div className="flex flex-wrap justify-center md:justify-end gap-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">
              {footerData.privacy_policy_text}
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              {footerData.terms_of_use_text}
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              {footerData.cookies_text}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;