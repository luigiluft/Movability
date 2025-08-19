import { useState } from "react";
import { ChevronDown, Flame, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const AdvancedNavigation = () => {
  const menuItems = [
    {
      title: "Speed",
      categories: ["Aero", "Endurance", "Climbing", "Time Trial"],
      brands: ["Pinarello", "Bianchi", "BMC", "Scott"],
      priceRanges: ["Até R$ 15k", "R$ 15k - R$ 30k", "R$ 30k+"],
      featured: { title: "Pinarello Dogma F12", price: "R$ 35.999", image: "/api/placeholder/120/80" }
    },
    {
      title: "MTB",
      categories: ["XC", "Trail", "Enduro", "Downhill"],
      brands: ["Scott", "Giant", "Trek", "Specialized"],
      priceRanges: ["Até R$ 8k", "R$ 8k - R$ 20k", "R$ 20k+"],
      featured: { title: "Scott Spark RC", price: "R$ 18.999", image: "/api/placeholder/120/80" }
    },
    {
      title: "Gravel",
      categories: ["Adventure", "Bikepacking", "Race", "Endurance"],
      brands: ["Wilier", "Bianchi", "BMC", "Giant"],
      priceRanges: ["Até R$ 10k", "R$ 10k - R$ 25k", "R$ 25k+"],
      featured: { title: "Wilier Jena", price: "R$ 12.999", image: "/api/placeholder/120/80" }
    },
    {
      title: "E-Bikes",
      categories: ["Urban", "MTB", "Road", "Cargo"],
      brands: ["Giant", "Scott", "BMC", "Trek"],
      priceRanges: ["Até R$ 15k", "R$ 15k - R$ 30k", "R$ 30k+"],
      featured: { title: "Giant Road-E+ Pro", price: "R$ 24.999", image: "/api/placeholder/120/80" }
    },
    {
      title: "Componentes",
      categories: ["Gruppos", "Rodas", "Pneus", "Cockpit"],
      brands: ["Shimano", "SRAM", "Campagnolo", "Mavic"],
      priceRanges: ["Até R$ 2k", "R$ 2k - R$ 8k", "R$ 8k+"],
      featured: { title: "Shimano Ultegra Di2", price: "R$ 6.999", image: "/api/placeholder/120/80" }
    }
  ];

  return (
    <NavigationMenu className="hidden lg:block">
      <NavigationMenuList className="space-x-2">
        {menuItems.map((item) => (
          <NavigationMenuItem key={item.title}>
            <NavigationMenuTrigger className="h-10 px-4 text-sm font-medium hover:bg-accent/50 data-[active]:bg-accent/50 data-[state=open]:bg-accent/50">
              {item.title}
              <ChevronDown className="ml-1 h-3 w-3 transition-transform duration-200" />
            </NavigationMenuTrigger>
            <NavigationMenuContent className="p-6 w-[600px]">
              <div className="grid grid-cols-4 gap-6">
                {/* Categories */}
                <div>
                  <h4 className="font-semibold text-sm mb-3 text-foreground">Categorias</h4>
                  <ul className="space-y-2">
                    {item.categories.map((category) => (
                      <li key={category}>
                        <NavigationMenuLink className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1">
                          {category}
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Brands */}
                <div>
                  <h4 className="font-semibold text-sm mb-3 text-foreground">Marcas</h4>
                  <ul className="space-y-2">
                    {item.brands.map((brand) => (
                      <li key={brand}>
                        <NavigationMenuLink className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1">
                          {brand}
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Price Ranges */}
                <div>
                  <h4 className="font-semibold text-sm mb-3 text-foreground">Faixa de Preço</h4>
                  <ul className="space-y-2">
                    {item.priceRanges.map((range) => (
                      <li key={range}>
                        <NavigationMenuLink className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1">
                          {range}
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Featured Product */}
                <div className="border-l border-border pl-4">
                  <h4 className="font-semibold text-sm mb-3 text-foreground flex items-center gap-1">
                    <Star className="w-3 h-3 text-primary" />
                    Em Destaque
                  </h4>
                  <div className="bg-muted/30 rounded-lg p-3">
                    <div className="aspect-video bg-muted rounded mb-2"></div>
                    <h5 className="font-medium text-sm text-foreground">{item.featured.title}</h5>
                    <p className="text-primary font-semibold text-sm">{item.featured.price}</p>
                    <Button size="sm" className="mt-2 w-full h-8 text-xs">
                      Ver Produto
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Quick Links */}
              <div className="border-t border-border pt-4 mt-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-foreground">Links Rápidos</h4>
                  <div className="flex gap-2">
                    <NavigationMenuLink className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      Mais Vendidos
                    </NavigationMenuLink>
                    <NavigationMenuLink className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1">
                      <Flame className="w-3 h-3" />
                      Ofertas
                    </NavigationMenuLink>
                  </div>
                </div>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
        
        {/* Additional Static Items */}
        <NavigationMenuItem>
          <NavigationMenuLink className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 hover:bg-accent/50 transition-colors">
            Acessórios
          </NavigationMenuLink>
        </NavigationMenuItem>
        
        <NavigationMenuItem>
          <Button 
            variant="default" 
            size="sm" 
            className="h-10 bg-gradient-to-r from-accent to-accent/80 text-accent-foreground hover:from-accent/90 hover:to-accent/70 font-semibold shadow-sm hover:shadow-md transition-all duration-300"
          >
            🔥 Ofertas Quentes
          </Button>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
};

export default AdvancedNavigation;