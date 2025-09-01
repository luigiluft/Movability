import { Button } from "@/components/ui/button";
import { User, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import DynamicNavigationMenu from "./DynamicNavigationMenu";
import MiniCart from "./MiniCart";
import SearchBar from "./SearchBar";

interface HeaderProps {
  searchPlaceholder?: string;
  languageDisplay?: string;
  loginButtonText?: string;
  showAdminLink?: boolean;
  showLanguage?: boolean;
}

const Header = ({ 
  searchPlaceholder = "O que você está procurando?",
  languageDisplay = "PT | BR",
  loginButtonText = "Entrar",
  showAdminLink = true,
  showLanguage = true
}: HeaderProps = {}) => {

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      {/* Mobile-First Main header */}
      <div className="container mx-auto px-4 sm:px-4">
        <div className="flex items-center justify-between h-16 sm:h-16 md:h-18">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0">
            <Logo size="sm" className="text-primary" />
          </div>

          {/* Search bar - Desktop only */}
          <div className="hidden lg:flex flex-1 max-w-md mx-8">
            <SearchBar 
              placeholder={searchPlaceholder}
              className="w-full"
            />
          </div>

          {/* Right actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {showLanguage && (
              <span className="hidden lg:block text-sm text-muted-foreground">{languageDisplay}</span>
            )}
            
            {/* Desktop actions */}
            <div className="hidden md:flex items-center space-x-2">
              {showAdminLink && (
                <Link to="/admin">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground touch-target">
                    <Settings className="h-5 w-5" />
                  </Button>
                </Link>
              )}
              <Button variant="ghost" size="icon" className="touch-target" onClick={() => window.location.href = '/auth'}>
                <User className="h-5 w-5" />
              </Button>
              <MiniCart />
              <Button variant="outline" size="sm" className="border-primary/20 hover:bg-primary hover:text-primary-foreground touch-target" onClick={() => window.location.href = '/auth'}>
                {loginButtonText}
              </Button>
            </div>

            {/* Mobile actions */}
            <div className="md:hidden flex items-center space-x-2">
              <MiniCart />
              <MobileMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;