import { Button } from "@/components/ui/button";
import { Home, Search, ShoppingCart, User, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShopify } from "@/contexts/ShopifyContext";

interface MobileBottomNavProps {
  activeTab?: string;
}

const MobileBottomNav = ({ activeTab = "home" }: MobileBottomNavProps) => {
  // Handle case where Shopify context is not available
  let cartCount = 0;
  try {
    const shopifyContext = useShopify();
    cartCount = shopifyContext.cartCount;
  } catch (error) {
    console.warn('ShopifyContext not available, using default cart count');
    cartCount = 0;
  }
  const navItems = [
    { id: "home", icon: Home, label: "Início", href: "/" },
    { id: "search", icon: Search, label: "Buscar", href: "/search" },
    { id: "cart", icon: ShoppingCart, label: "Carrinho", href: "/cart", badge: cartCount },
    { id: "wishlist", icon: Heart, label: "Favoritos", href: "/wishlist" },
    { id: "profile", icon: User, label: "Perfil", href: "/profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border lg:hidden shadow-lg">
      <div className="flex items-center justify-around px-1 py-2 safe-area-bottom">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              className={cn(
                "flex-1 flex flex-col items-center gap-1 h-auto py-3 px-2",
                "min-h-[64px] min-w-[64px] relative transition-all duration-300 rounded-xl touch-target",
                isActive 
                  ? "text-primary bg-primary/10 shadow-sm scale-105" 
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
              asChild
            >
              <a href={item.href} aria-label={item.label}>
                <div className="flex flex-col items-center gap-1">
                  <div className="relative">
                    <Icon className={cn(
                      "w-5 h-5 transition-all duration-300",
                      isActive && "scale-110 drop-shadow-sm"
                    )} />
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold border-2 border-background shadow-md animate-pulse">
                        {item.badge > 99 ? "99+" : item.badge}
                      </span>
                    )}
                  </div>
                  <span className={cn(
                    "text-xs font-medium transition-all duration-300 mt-1",
                    isActive 
                      ? "text-primary font-bold" 
                      : "text-muted-foreground"
                  )}>
                    {item.label}
                  </span>
                </div>
              </a>
            </Button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;