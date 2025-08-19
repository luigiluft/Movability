import { Instagram, Youtube, Linkedin } from "lucide-react";
import Logo from "./Logo";

const Footer = () => {
  return (
    <footer className="bg-muted/30 text-foreground border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Logo and tagline */}
          <div className="lg:col-span-1">
            <Logo className="h-8 w-auto mb-4 text-primary" />
            <p className="text-muted-foreground text-sm">
              Sua próxima bike, a um clique de distância.
            </p>
          </div>

          {/* Buy */}
          <div>
            <h3 className="font-semibold mb-6 text-foreground">Comprar</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Processo de verificação</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Como enviamos</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Serviços</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Perguntas frequentes</a></li>
            </ul>
          </div>

          {/* About us */}
          <div>
            <h3 className="font-semibold mb-6 text-foreground">Sobre nós</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Por que nós</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Trabalhe conosco</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Revista</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Termos de Serviço</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-6 text-foreground">Suporte</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Contate-nos</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Central de ajuda</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Encontrar bike</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Guia de tamanhos</a></li>
            </ul>
          </div>

          {/* Follow us */}
          <div>
            <h3 className="font-semibold mb-6 text-foreground">Nos siga!</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-border mt-12 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Top brands */}
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Top marcas</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                <a href="#" className="hover:text-primary transition-colors">BMC</a>
                <a href="#" className="hover:text-primary transition-colors">Bianchi</a>
                <a href="#" className="hover:text-primary transition-colors">Wilier</a>
                <a href="#" className="hover:text-primary transition-colors">Giant</a>
                <a href="#" className="hover:text-primary transition-colors">Scott</a>
                <a href="#" className="hover:text-primary transition-colors">Pinarello</a>
              </div>
            </div>

            {/* Top categories */}
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Top categorias</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                <a href="#" className="hover:text-primary transition-colors">Speed</a>
                <a href="#" className="hover:text-primary transition-colors">MTB</a>
                <a href="#" className="hover:text-primary transition-colors">Gravel</a>
                <a href="#" className="hover:text-primary transition-colors">E-Bike</a>
                <a href="#" className="hover:text-primary transition-colors">Componentes</a>
                <a href="#" className="hover:text-primary transition-colors">Acessórios</a>
              </div>
            </div>

            {/* Shop by price */}
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Compre por preço</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                <a href="#" className="hover:text-primary transition-colors">Econômicas</a>
                <a href="#" className="hover:text-primary transition-colors">Intermediárias</a>
                <a href="#" className="hover:text-primary transition-colors">Alto Padrão</a>
                <a href="#" className="hover:text-primary transition-colors">Premium</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;