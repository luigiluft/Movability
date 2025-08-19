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
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border lg:hidden">
      <div className="flex items-center justify-around px-2 py-2 safe-area-bottom">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              className={cn(
                "flex-1 flex flex-col items-center gap-1 h-auto py-2 px-1",
                "min-h-[60px] relative",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
              asChild
            >
              <a href={item.href} aria-label={item.label}>
                <div className="relative">
                  <Icon className={cn(
                    "w-5 h-5 transition-all duration-200",
                    isActive && "scale-110"
                  )} />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  )}
                </div>
                <span className={cn(
                  "text-xs font-medium transition-all duration-200",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  {item.label}
                </span>
              </a>
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default MobileBottomNav;