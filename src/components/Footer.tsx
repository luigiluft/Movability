import { Instagram, Youtube, Linkedin, Mail, Shield, CheckCircle, Users, Star, Phone, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import Logo from "./Logo";
import { useCMSContentDual } from '@/hooks/useCMSContentDual';
import { useContentSync } from '@/hooks/useContentSync';

const Footer = () => {
  // Load footer content from CMS
  const { getContent, getSectionContent } = useCMSContentDual('footer');
  
  // Enable content synchronization
  useContentSync({ enableRealTime: true });

  // Get footer data with fallbacks
  const footerData = {
    company_description: getSectionContent('footer', 'company_description', 'Sua próxima bike, a um clique de distância. Especialistas em ciclismo com mais de 10 anos de experiência.'),
    phone: getSectionContent('footer', 'phone', '(11) 3456-7890'),
    address: getSectionContent('footer', 'address', 'São Paulo, SP - Brasil'),
    hours: getSectionContent('footer', 'hours', 'Seg-Sex: 8h às 18h'),
    instagram_url: getSectionContent('footer', 'instagram_url', ''),
    youtube_url: getSectionContent('footer', 'youtube_url', ''),
    linkedin_url: getSectionContent('footer', 'linkedin_url', ''),
    copyright_text: getSectionContent('footer', 'copyright_text', '© 2024 BikeStore. Todos os direitos reservados.'),
    newsletter_title: getSectionContent('footer', 'newsletter_title', 'Fique por dentro das melhores ofertas'),
    newsletter_description: getSectionContent('footer', 'newsletter_description', 'Receba primeiro as promoções exclusivas, lançamentos e dicas dos melhores ciclistas')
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
                  Inscrever-se
                  <Mail className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Checkbox id="newsletter-terms" />
                <label htmlFor="newsletter-terms" className="leading-tight">
                  Aceito receber comunicações por e-mail e estou ciente da política de privacidade
                </label>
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
                <span className="text-sm">{footerData.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{footerData.address}</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                <Clock className="w-4 h-4" />
                <span className="text-sm">{footerData.hours}</span>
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

          {/* Buy */}
          <div className="space-y-4">
            <h3 className="font-bold text-foreground text-lg mb-6">Comprar</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Processo de verificação
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Como enviamos
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Serviços especializados
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Perguntas frequentes
              </a></li>
            </ul>
          </div>

          {/* About us */}
          <div className="space-y-4">
            <h3 className="font-bold text-foreground text-lg mb-6">Sobre nós</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Por que escolher a gente
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Trabalhe conosco
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Revista e Blog
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Termos de Serviço
              </a></li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="font-bold text-foreground text-lg mb-6">Suporte</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Contate-nos
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Central de ajuda
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Encontrar sua bike
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Guia de tamanhos
              </a></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-bold text-foreground text-lg mb-6">Links Rápidos</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Ofertas do dia
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Lançamentos
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Mais vendidos
              </a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group">
                <CheckCircle className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                Avaliações
              </a></li>
            </ul>
          </div>
        </div>

        {/* Enhanced Bottom section */}
        <div className="border-t border-border/50 mt-12 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Top brands */}
            <div className="space-y-4">
              <h4 className="font-bold text-foreground flex items-center gap-2">
                <Star className="w-4 h-4 text-primary" />
                Top Marcas
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {["BMC", "Bianchi", "Wilier", "Giant", "Scott", "Pinarello"].map((brand) => (
                  <a key={brand} href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors p-2 rounded-md hover:bg-muted/30">
                    {brand}
                  </a>
                ))}
              </div>
            </div>

            {/* Top categories */}
            <div className="space-y-4">
              <h4 className="font-bold text-foreground flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-primary" />
                Top Categorias
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {["Speed", "MTB", "Gravel", "E-Bike", "Componentes", "Acessórios"].map((category) => (
                  <a key={category} href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors p-2 rounded-md hover:bg-muted/30">
                    {category}
                  </a>
                ))}
              </div>
            </div>

            {/* Shop by price */}
            <div className="space-y-4">
              <h4 className="font-bold text-foreground flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-primary" />
                Faixas de Preço
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {["Econômicas", "Intermediárias", "Alto Padrão", "Premium"].map((range) => (
                  <a key={range} href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors p-2 rounded-md hover:bg-muted/30">
                    {range}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-border/30 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              {footerData.copyright_text}
            </p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-primary transition-colors">Política de Privacidade</a>
              <a href="#" className="hover:text-primary transition-colors">Termos de Uso</a>
              <a href="#" className="hover:text-primary transition-colors">Cookies</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;