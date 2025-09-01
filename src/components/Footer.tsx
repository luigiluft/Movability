import { Phone, Mail, MapPin, Instagram, Facebook, Shield, Truck, CreditCard, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-card to-card/80 border-t">
      {/* Trust Indicators */}
      <div className="border-b border-border/30">
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 text-center md:text-left">
              <div className="bg-primary/10 p-2 rounded-full">
                <Truck className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">Frete Grátis</p>
                <p className="text-xs text-muted-foreground">Acima de R$ 2.500</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 text-center md:text-left">
              <div className="bg-primary/10 p-2 rounded-full">
                <Shield className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">Garantia</p>
                <p className="text-xs text-muted-foreground">Produtos originais</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 text-center md:text-left">
              <div className="bg-primary/10 p-2 rounded-full">
                <CreditCard className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">Parcelamento</p>
                <p className="text-xs text-muted-foreground">Até 12x sem juros</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 text-center md:text-left">
              <div className="bg-primary/10 p-2 rounded-full">
                <Clock className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">Atendimento</p>
                <p className="text-xs text-muted-foreground">Seg a Sex 9h-18h</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Company Info */}
          <div className="space-y-4 lg:col-span-2">
            <div className="space-y-3">
              <h3 className="font-bold text-lg text-foreground">Barcellos</h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                Especializada em bicicletas premium das melhores marcas mundiais. 
                Oferecemos qualidade WorldTour para ciclistas que buscam performance e excelência.
              </p>
            </div>
            
            {/* Newsletter */}
            <div className="space-y-3">
              <h4 className="font-medium text-foreground text-sm">Fique por dentro das novidades</h4>
              <div className="flex gap-2 max-w-sm">
                <input 
                  type="email" 
                  placeholder="Seu e-mail" 
                  className="flex-1 px-3 py-2 text-xs border border-border rounded-md bg-background/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <Button size="sm" className="px-4 text-xs">
                  Inscrever
                </Button>
              </div>
            </div>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              <div className="bg-background/50 p-2 rounded-full hover:bg-primary/10 transition-colors cursor-pointer">
                <Instagram className="h-4 w-4 text-muted-foreground hover:text-primary" />
              </div>
              <div className="bg-background/50 p-2 rounded-full hover:bg-primary/10 transition-colors cursor-pointer">
                <Facebook className="h-4 w-4 text-muted-foreground hover:text-primary" />
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Links Úteis</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/about" className="text-muted-foreground hover:text-primary transition-colors">Sobre Nós</a></li>
              <li><a href="/search" className="text-muted-foreground hover:text-primary transition-colors">Catálogo</a></li>
              <li><a href="/support" className="text-muted-foreground hover:text-primary transition-colors">Suporte</a></li>
              <li><a href="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contato</a></li>
              <li><a href="/institutional" className="text-muted-foreground hover:text-primary transition-colors">Institucional</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Atendimento</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <span>(11) 99999-9999</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <span>contato@barcellos.com</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span>São Paulo, SP</span>
              </div>
              <div className="text-xs text-muted-foreground mt-3 p-2 bg-background/30 rounded">
                <strong>Horário:</strong><br />
                Seg a Sex: 9h às 18h<br />
                Sáb: 9h às 14h
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border/30 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>&copy; 2024 Barcellos Bikes. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-primary transition-colors">Política de Privacidade</a>
            <a href="#" className="hover:text-primary transition-colors">Termos de Uso</a>
            <a href="#" className="hover:text-primary transition-colors">Trocas e Devoluções</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;