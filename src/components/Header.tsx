import { Button } from "@/components/ui/button";
import { User, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import DynamicNavigationMenu from "./DynamicNavigationMenu";
import MiniCart from "./MiniCart";
import SearchBar from "./SearchBar";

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
            <SearchBar 
              placeholder="O que você está procurando?"
              className="w-full"
            />
          </div>

          {/* Right actions */}
          <div className="flex items-center space-x-1 sm:space-x-3">
            <span className="hidden lg:block text-sm text-muted-foreground">PT | BR</span>
            
            {/* Desktop actions */}
            <div className="hidden md:flex items-center space-x-2">
              <Link to="/admin">
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                  <Settings className="h-5 w-5" />
                </Button>
              </Link>
              <Button variant="ghost" size="icon" onClick={() => window.location.href = '/auth'}>
                <User className="h-5 w-5" />
              </Button>
              <MiniCart />
              <Button variant="outline" size="sm" className="border-primary/20 hover:bg-primary hover:text-primary-foreground" onClick={() => window.location.href = '/auth'}>
                Entrar
              </Button>
            </div>

            {/* Mobile actions */}
            <div className="md:hidden flex items-center space-x-1">
              <MiniCart />
              <MobileMenu />
            </div>
          </div>
        </div>

        {/* Dynamic Navigation */}
        <div className="border-t border-border/30 py-3">
          <DynamicNavigationMenu />
        </div>

        {/* Mobile Search Bar */}
        <div className="lg:hidden px-2 pb-3 border-t border-border/30">
          <SearchBar 
            placeholder="Buscar produtos..."
            className="w-full mt-3"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;