import { Instagram, Youtube, Linkedin } from "lucide-react";
import Logo from "./Logo";

const Footer = () => {
  return (
    <footer className="bg-primary text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Logo and tagline */}
          <div className="lg:col-span-1">
            <Logo className="h-8 w-auto mb-4 text-white" />
            <p className="text-white/80 text-sm">
              Sua próxima bike, a um clique de distância.
            </p>
          </div>

          {/* Buy */}
          <div>
            <h3 className="font-semibold mb-6">Comprar</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li><a href="#" className="hover:text-white transition-colors">Processo de verificação</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Como enviamos</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Serviços</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Perguntas frequentes</a></li>
            </ul>
          </div>

          {/* About us */}
          <div>
            <h3 className="font-semibold mb-6">Sobre nós</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li><a href="#" className="hover:text-white transition-colors">Por que nós</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Trabalhe conosco</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Revista</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Termos de Serviço</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-6">Suporte</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li><a href="#" className="hover:text-white transition-colors">Contate-nos</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Central de ajuda</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Encontrar bike</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Guia de tamanhos</a></li>
            </ul>
          </div>

          {/* Follow us */}
          <div>
            <h3 className="font-semibold mb-6">Nos siga!</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-white/80 hover:text-white transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-white/80 hover:text-white transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
              <a href="#" className="text-white/80 hover:text-white transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-white/20 mt-12 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Top brands */}
            <div>
              <h4 className="font-semibold mb-4">Top marcas</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-white/80">
                <a href="#" className="hover:text-white transition-colors">BMC</a>
                <a href="#" className="hover:text-white transition-colors">Bianchi</a>
                <a href="#" className="hover:text-white transition-colors">Wilier</a>
                <a href="#" className="hover:text-white transition-colors">Giant</a>
                <a href="#" className="hover:text-white transition-colors">Scott</a>
                <a href="#" className="hover:text-white transition-colors">Pinarello</a>
              </div>
            </div>

            {/* Top categories */}
            <div>
              <h4 className="font-semibold mb-4">Top categorias</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-white/80">
                <a href="#" className="hover:text-white transition-colors">Speed</a>
                <a href="#" className="hover:text-white transition-colors">MTB</a>
                <a href="#" className="hover:text-white transition-colors">Gravel</a>
                <a href="#" className="hover:text-white transition-colors">E-Bike</a>
                <a href="#" className="hover:text-white transition-colors">Componentes</a>
                <a href="#" className="hover:text-white transition-colors">Acessórios</a>
              </div>
            </div>

            {/* Shop by price */}
            <div>
              <h4 className="font-semibold mb-4">Compre por preço</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-white/80">
                <a href="#" className="hover:text-white transition-colors">Econômicas</a>
                <a href="#" className="hover:text-white transition-colors">Intermediárias</a>
                <a href="#" className="hover:text-white transition-colors">Alto Padrão</a>
                <a href="#" className="hover:text-white transition-colors">Premium</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;