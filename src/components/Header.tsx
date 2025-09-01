import { Button } from "@/components/ui/button";
import { User, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import DynamicNavigationMenu from "./DynamicNavigationMenu";
import MiniCart from "./MiniCart";
import SearchBar from "./SearchBar";

interface PromotionalBanner {
  title: string;
  background_color: string;
  text_color: string;
  is_active: boolean;
}

const Header = () => {
  const [banner, setBanner] = useState<PromotionalBanner | null>(null);

  useEffect(() => {
    loadBanner();
  }, []);

  const loadBanner = async () => {
    try {
      const { data } = await supabase
        .from('site_content_new')
        .select('field_key, field_value')
        .eq('section_key', 'promotional_banner');

      if (data && data.length > 0) {
        const bannerData: Record<string, string> = {};
        data.forEach(item => {
          bannerData[item.field_key] = item.field_value || '';
        });

        if (bannerData.is_active === 'true') {
          setBanner({
            title: bannerData.title || '',
            background_color: bannerData.background_color || '#000000',
            text_color: bannerData.text_color || '#ffffff',
            is_active: true
          });
        }
      }
    } catch (error) {
      console.error('Error loading banner:', error);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      {/* Mobile-Optimized Top banner */}
      {banner && (
        <div 
          className="border-b"
          style={{ 
            backgroundColor: banner.background_color,
            color: banner.text_color 
          }}
        >
          <div className="container mx-auto px-4 sm:px-4 py-2 sm:py-2.5">
            <p className="text-xs sm:text-sm text-center font-medium line-clamp-2 leading-relaxed">
              {banner.title}
            </p>
          </div>
        </div>
      )}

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
              placeholder="O que você está procurando?"
              className="w-full"
            />
          </div>

          {/* Right actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <span className="hidden lg:block text-sm text-muted-foreground">PT | BR</span>
            
            {/* Desktop actions */}
            <div className="hidden md:flex items-center space-x-2">
              <Link to="/admin">
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground touch-target">
                  <Settings className="h-5 w-5" />
                </Button>
              </Link>
              <Button variant="ghost" size="icon" className="touch-target" onClick={() => window.location.href = '/auth'}>
                <User className="h-5 w-5" />
              </Button>
              <MiniCart />
              <Button variant="outline" size="sm" className="border-primary/20 hover:bg-primary hover:text-primary-foreground touch-target" onClick={() => window.location.href = '/auth'}>
                Entrar
              </Button>
            </div>

            {/* Mobile actions */}
            <div className="md:hidden flex items-center space-x-2">
              <MiniCart />
              <MobileMenu />
            </div>
          </div>
        </div>

        {/* Mobile-Optimized Dynamic Navigation */}
        <div className="border-t border-border/30 py-2 sm:py-3">
          <DynamicNavigationMenu />
        </div>

          {/* Mobile-First Search Bar */}
          <div className="lg:hidden px-0 pb-3 border-t border-border/30">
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