import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ShoppingCart, User, Menu } from "lucide-react";
import Logo from "./Logo";

const Header = () => {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      {/* Top bar */}
      <div className="border-b bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-2">
          <p className="text-sm text-center">
            Frete grátis em pedidos acima de R$ 2.500. Promoções de verão com até 30% de desconto!
          </p>
        </div>
      </div>

      {/* Main header */}
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Logo className="h-8 w-auto text-primary" />
          </div>

          {/* Search bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="O que você está procurando?"
                className="pl-10 w-full"
              />
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center space-x-4">
            <span className="hidden sm:block text-sm">PT | BR</span>
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 bg-bike-red text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                0
              </span>
            </Button>
            <Button variant="outline">Entrar</Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-8 py-4 border-t">
          <a href="#" className="text-sm font-medium hover:text-primary transition-colors">Speed</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-colors">MTB</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-colors">Gravel</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-colors">E-Bikes</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-colors">Triathlon</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-colors">Componentes</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-colors">Acessórios</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-colors">Marcas</a>
          <Button variant="default" size="sm" className="bg-bike-red hover:bg-bike-red/90">
            Ofertas Quentes
          </Button>
        </nav>
      </div>
    </header>
  );
};

export default Header;