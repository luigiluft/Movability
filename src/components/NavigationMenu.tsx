import { Flame, Star, TrendingUp, Zap, Award } from "lucide-react";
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
            </NavigationMenuTrigger>
            <NavigationMenuContent className="p-0 w-[700px] bg-background border shadow-lg rounded-lg overflow-hidden">
              {/* Featured Section - Top Banner */}
              <div className="bg-gradient-subtle p-4 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Award className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{item.featured.title}</h3>
                      <p className="text-primary font-bold">{item.featured.price}</p>
                    </div>
                  </div>
                  <Button size="sm" className="h-8 shadow-sm">
                    Ver Produto
                  </Button>
                </div>
              </div>
              
              {/* Main Content Grid */}
              <div className="p-6">
                <div className="grid grid-cols-3 gap-8">
                  {/* Categories */}
                  <div>
                    <h4 className="font-semibold text-base mb-4 text-foreground flex items-center gap-2">
                      <Zap className="w-4 h-4 text-primary" />
                      Categorias
                    </h4>
                    <ul className="space-y-3">
                      {item.categories.map((category) => (
                        <li key={category}>
                          <NavigationMenuLink className="block text-sm text-muted-foreground hover:text-primary hover:translate-x-1 transition-all duration-200 py-1 px-2 rounded hover:bg-accent/30">
                            {category}
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Brands */}
                  <div>
                    <h4 className="font-semibold text-base mb-4 text-foreground flex items-center gap-2">
                      <Star className="w-4 h-4 text-primary" />
                      Marcas Top
                    </h4>
                    <ul className="space-y-3">
                      {item.brands.map((brand) => (
                        <li key={brand}>
                          <NavigationMenuLink className="block text-sm text-muted-foreground hover:text-primary hover:translate-x-1 transition-all duration-200 py-1 px-2 rounded hover:bg-accent/30">
                            {brand}
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Price Ranges */}
                  <div>
                    <h4 className="font-semibold text-base mb-4 text-foreground flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      Faixa de Preço
                    </h4>
                    <ul className="space-y-3">
                      {item.priceRanges.map((range) => (
                        <li key={range}>
                          <NavigationMenuLink className="block text-sm text-muted-foreground hover:text-primary hover:translate-x-1 transition-all duration-200 py-1 px-2 rounded hover:bg-accent/30">
                            {range}
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                {/* Quick Actions */}
                <div className="border-t border-border pt-4 mt-6">
                  <div className="flex items-center justify-center gap-4">
                    <NavigationMenuLink className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-accent/30">
                      <TrendingUp className="w-4 h-4" />
                      Mais Vendidos
                    </NavigationMenuLink>
                    <div className="w-px h-4 bg-border"></div>
                    <NavigationMenuLink className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-accent/30">
                      <Flame className="w-4 h-4" />
                      Ofertas Especiais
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