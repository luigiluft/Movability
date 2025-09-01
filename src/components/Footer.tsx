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
    company_hours: getSectionContent('footer', 'company_hours', 'Segunda a Sexta: 9h às 18h | Sábado: 9h às 17h'),

    // Social Media
    instagram_url: getSectionContent('footer', 'instagram_url', ''),
    youtube_url: getSectionContent('footer', 'youtube_url', ''),
    linkedin_url: getSectionContent('footer', 'linkedin_url', ''),

    // Newsletter
    newsletter_title: getSectionContent('footer', 'newsletter_title', 'Newsletter Exclusiva'),
    newsletter_description: getSectionContent('footer', 'newsletter_description', 'Receba dicas exclusivas e novidades do mundo do ciclismo'),
    newsletter_button_text: getSectionContent('footer', 'newsletter_button_text', 'Inscrever-se'),
    newsletter_terms_text: getSectionContent('footer', 'newsletter_terms_text', 'Aceito receber comunicações por email'),

    // Copyright
    copyright_text: getSectionContent('footer', 'copyright_text', '© 2025 Bike Store. Todos os direitos reservados.'),
    privacy_policy_text: getSectionContent('footer', 'privacy_policy_text', 'Política de Privacidade'),
    terms_of_use_text: getSectionContent('footer', 'terms_of_use_text', 'Termos de Uso'),
    cookies_text: getSectionContent('footer', 'cookies_text', 'Cookies'),

    // Navigation Links - Simplified
    nav_shop_text: getSectionContent('footer', 'nav_shop_text', 'Comprar'),
    nav_about_text: getSectionContent('footer', 'nav_about_text', 'Sobre Nós'),
    nav_support_text: getSectionContent('footer', 'nav_support_text', 'Suporte'),
    nav_contact_text: getSectionContent('footer', 'nav_contact_text', 'Contato'),

    // Quick Links - Simplified  
    quick_offers_text: getSectionContent('footer', 'quick_offers_text', 'Ofertas'),
    quick_new_text: getSectionContent('footer', 'quick_new_text', 'Lançamentos'),
    quick_popular_text: getSectionContent('footer', 'quick_popular_text', 'Populares'),
    quick_brands_text: getSectionContent('footer', 'quick_brands_text', 'Marcas'),

    // Top Categories - Simplified
    category_speed: getSectionContent('footer', 'category_speed', 'Speed'),
    category_mtb: getSectionContent('footer', 'category_mtb', 'MTB'),  
    category_gravel: getSectionContent('footer', 'category_gravel', 'Gravel'),
    category_ebike: getSectionContent('footer', 'category_ebike', 'E-Bike'),
  };

  return (
    <footer className="bg-gradient-to-b from-muted/20 to-muted/40 text-foreground border-t border-border/50">
      {/* Newsletter Section - Compact */}
      <div className="bg-gradient-to-r from-primary/5 via-primary/3 to-accent/5 border-b border-border/30">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {/* Newsletter Header */}
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2 shadow-sm">
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-primary font-semibold text-sm">{footerData.newsletter_title}</span>
              </div>
              <p className="text-base text-muted-foreground max-w-xl mx-auto">
                {footerData.newsletter_description}
              </p>
            </div>

            {/* Newsletter Form */}
            <div className="max-w-md mx-auto space-y-3">
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Seu melhor e-mail"
                  className="flex-1 h-10 bg-background/80 backdrop-blur-sm border-border/50 focus:border-primary shadow-sm"
                />
                <Button className="h-10 px-6 shadow-lg hover:shadow-xl transition-all duration-300 group">
                  {footerData.newsletter_button_text}
                  <Mail className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
              
              <div className="flex items-center justify-center space-x-2 text-xs text-muted-foreground">
                <Checkbox id="newsletter-terms" />
                <Label htmlFor="newsletter-terms" className="leading-tight">
                  {footerData.newsletter_terms_text}
                </Label>
              </div>
            </div>

            {/* Trust Indicators - Compact */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/20">
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Users className="w-4 h-4 text-primary" />
                <span className="font-medium">50k+ Ciclistas</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Star className="w-4 h-4 text-accent" />
                <span className="font-medium">98% Satisfação</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Shield className="w-4 h-4 text-primary" />
                <span className="font-medium">0% Spam</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content - Redesigned */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info - Compact */}
          <div className="space-y-4">
            <div className="space-y-3">
              <Logo className="h-8 w-auto text-primary" />
              <p className="text-muted-foreground text-sm leading-relaxed">
                {footerData.company_description}
              </p>
            </div>
            
            {/* Contact Info - Compact */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                <Phone className="w-3 h-3" />
                <span className="text-xs">{footerData.company_phone}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                <MapPin className="w-3 h-3" />
                <span className="text-xs">{footerData.company_address}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                <Clock className="w-3 h-3" />
                <span className="text-xs">{footerData.company_hours}</span>
              </div>
            </div>

            {/* Social Media - Compact */}
            <div className="space-y-2">
              <h4 className="font-semibold text-sm text-foreground">Nos siga!</h4>
              <div className="flex space-x-2">
                {footerData.instagram_url && (
                  <a href={footerData.instagram_url} target="_blank" rel="noopener noreferrer" className="p-2 bg-muted/50 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 group">
                    <Instagram className="h-4 w-4 group-hover:scale-110 transition-transform" />
                  </a>
                )}
                {footerData.youtube_url && (
                  <a href={footerData.youtube_url} target="_blank" rel="noopener noreferrer" className="p-2 bg-muted/50 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 group">
                    <Youtube className="h-4 w-4 group-hover:scale-110 transition-transform" />
                  </a>
                )}
                {footerData.linkedin_url && (
                  <a href={footerData.linkedin_url} target="_blank" rel="noopener noreferrer" className="p-2 bg-muted/50 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 group">
                    <Linkedin className="h-4 w-4 group-hover:scale-110 transition-transform" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Navigation - Simplified */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Navegação</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="/busca" className="hover:text-foreground transition-colors">{footerData.nav_shop_text}</a></li>
              <li><a href="/sobre" className="hover:text-foreground transition-colors">{footerData.nav_about_text}</a></li>
              <li><a href="/suporte" className="hover:text-foreground transition-colors">{footerData.nav_support_text}</a></li>
              <li><a href="/contato" className="hover:text-foreground transition-colors">{footerData.nav_contact_text}</a></li>
            </ul>
          </div>

          {/* Categories - Simplified */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Categorias</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="/busca?category=speed" className="hover:text-foreground transition-colors">{footerData.category_speed}</a></li>
              <li><a href="/busca?category=mtb" className="hover:text-foreground transition-colors">{footerData.category_mtb}</a></li>
              <li><a href="/busca?category=gravel" className="hover:text-foreground transition-colors">{footerData.category_gravel}</a></li>
              <li><a href="/busca?category=ebike" className="hover:text-foreground transition-colors">{footerData.category_ebike}</a></li>
            </ul>
          </div>

          {/* Quick Links - Simplified */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Links Rápidos</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="/busca?filter=ofertas" className="hover:text-foreground transition-colors">{footerData.quick_offers_text}</a></li>
              <li><a href="/busca?filter=novos" className="hover:text-foreground transition-colors">{footerData.quick_new_text}</a></li>
              <li><a href="/busca?sort=populares" className="hover:text-foreground transition-colors">{footerData.quick_popular_text}</a></li>
              <li><a href="/busca?filter=marcas" className="hover:text-foreground transition-colors">{footerData.quick_brands_text}</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar - Simplified */}
      <div className="border-t border-border/30 bg-muted/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <p className="text-xs text-muted-foreground">
              {footerData.copyright_text}
            </p>
            <div className="flex space-x-4 text-xs text-muted-foreground">
              <a href="/privacidade" className="hover:text-foreground transition-colors">
                {footerData.privacy_policy_text}
              </a>
              <a href="/termos" className="hover:text-foreground transition-colors">
                {footerData.terms_of_use_text}
              </a>
              <a href="/cookies" className="hover:text-foreground transition-colors">
                {footerData.cookies_text}
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;