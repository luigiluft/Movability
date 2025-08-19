import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ShoppingCart, User } from "lucide-react";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";

const Header = () => {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      {/* Top bar */}
      <div className="border-b bg-gradient-to-r from-primary to-primary/90 text-primary-foreground">
        <div className="container mx-auto px-2 sm:px-4 py-2">
          <p className="text-xs sm:text-sm text-center font-medium">
            <span className="hidden sm:inline">Frete grátis em pedidos acima de R$ 2.500. </span>
            Promoções de verão com até 30% de desconto!
          </p>
        </div>
      </div>

      {/* Main header */}
      <div className="container mx-auto px-2 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Logo size="sm" className="text-primary" />
          </div>

          {/* Search bar - Desktop only */}
          <div className="hidden lg:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="O que você está procurando?"
                className="pl-10 w-full border-border/50 focus:border-primary"
              />
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center space-x-1 sm:space-x-3">
            <span className="hidden lg:block text-sm text-muted-foreground">PT | BR</span>
            
            {/* Desktop actions */}
            <div className="hidden md:flex items-center space-x-2">
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full text-xs w-5 h-5 flex items-center justify-center font-medium">
                  0
                </span>
              </Button>
              <Button variant="outline" size="sm" className="border-primary/20 hover:bg-primary hover:text-primary-foreground">
                Entrar
              </Button>
            </div>

            {/* Mobile actions */}
            <div className="md:hidden flex items-center space-x-1">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full text-xs w-4 h-4 flex items-center justify-center font-medium">
                  0
                </span>
              </Button>
              <MobileMenu />
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8 py-3 sm:py-4 border-t border-border/30">
          <a href="#" className="text-sm font-medium hover:text-primary transition-all duration-200 hover:scale-105">Speed</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-all duration-200 hover:scale-105">MTB</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-all duration-200 hover:scale-105">Gravel</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-all duration-200 hover:scale-105">E-Bikes</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-all duration-200 hover:scale-105">Triathlon</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-all duration-200 hover:scale-105">Componentes</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-all duration-200 hover:scale-105">Acessórios</a>
          <a href="#" className="text-sm font-medium hover:text-primary transition-all duration-200 hover:scale-105">Marcas</a>
          <Button 
            variant="default" 
            size="sm" 
            className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground hover:from-accent/90 hover:to-accent/70 font-semibold shadow-md hover:shadow-lg transition-all duration-300"
          >
            🔥 Ofertas Quentes
          </Button>
        </nav>

        {/* Mobile Search Bar */}
        <div className="lg:hidden px-2 pb-3 border-t border-border/30">
          <div className="relative w-full mt-3">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar produtos..."
              className="pl-10 w-full border-border/50 focus:border-primary"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;