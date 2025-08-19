import { Flame, Star, TrendingUp, Zap, Award, Mountain, Route, Bike, Wrench, ShoppingBag, Crown, ArrowRight, Percent } from "lucide-react";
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
      icon: Route,
      categories: [
        "Aero", "Endurance", "Climbing", "Time Trial", "Pro Racing", 
        "Competition", "Gran Fondo", "Classic Racing", "Sprint", "Pursuit"
      ],
      brands: ["Pinarello", "Bianchi", "BMC", "Scott", "Wilier", "Colnago"],
      priceRanges: ["Até R$ 10k", "R$ 10k - R$ 20k", "R$ 20k - R$ 40k", "R$ 40k+"],
      highlights: ["Lançamentos 2024", "Bikes Profissionais", "Carbon Premium"],
      featured: { 
        title: "Pinarello Dogma F12", 
        price: "R$ 35.999", 
        badge: "Profissional",
        description: "A mesma bike dos campeões do Tour de France"
      }
    },
    {
      title: "MTB",
      icon: Mountain,
      categories: [
        "XC Cross Country", "Trail", "Enduro", "Downhill", "All Mountain", 
        "Freeride", "Marathon", "Short Track", "E-MTB", "Fat Bike"
      ],
      brands: ["Scott", "Giant", "Trek", "Specialized", "Cannondale", "Santa Cruz"],
      priceRanges: ["Até R$ 5k", "R$ 5k - R$ 12k", "R$ 12k - R$ 25k", "R$ 25k+"],
      highlights: ["Full Suspension", "Hardtail", "Carbon Frame"],
      featured: { 
        title: "Scott Spark RC World Cup", 
        price: "R$ 28.999", 
        badge: "World Cup",
        description: "Performance de competição mundial"
      }
    },
    {
      title: "Gravel",
      icon: Bike,
      categories: [
        "Adventure", "Bikepacking", "Gravel Race", "Cyclocross", "Touring", 
        "All Road", "Endurance", "Exploration", "Multi Surface", "Commuter"
      ],
      brands: ["Wilier", "Bianchi", "BMC", "Giant", "Pinarello", "Scott"],
      priceRanges: ["Até R$ 8k", "R$ 8k - R$ 18k", "R$ 18k - R$ 35k", "R$ 35k+"],
      highlights: ["Tubeless Ready", "Carbon Gravel", "Adventure Ready"],
      featured: { 
        title: "Wilier Jena Hybrid", 
        price: "R$ 16.999", 
        badge: "Adventure",
        description: "Pronta para qualquer terreno"
      }
    },
    {
      title: "E-Bikes",
      icon: Zap,
      categories: [
        "Urban E-Bike", "MTB Elétrica", "Speed Elétrica", "Cargo Bike", 
        "Dobrável Elétrica", "Trekking", "Commuter", "City E-Bike", "Hybrid", "Touring"
      ],
      brands: ["Giant", "Scott", "BMC", "Trek", "Specialized", "Cannondale"],
      priceRanges: ["Até R$ 12k", "R$ 12k - R$ 25k", "R$ 25k - R$ 40k", "R$ 40k+"],
      highlights: ["Bateria Longa Duração", "Motor Central", "Smart Connect"],
      featured: { 
        title: "Giant Road-E+ Pro", 
        price: "R$ 29.999", 
        badge: "Smart Tech",
        description: "Tecnologia e performance elétrica"
      }
    },
    {
      title: "Componentes",
      icon: Wrench,
      categories: [
        "Groupsets Completos", "Freios", "Câmbios", "Cassetes", "Correntes", 
        "Pedivelas", "Rodas", "Pneus", "Cockpit", "Selins"
      ],
      brands: ["Shimano", "SRAM", "Campagnolo", "Mavic", "DT Swiss", "Fulcrum"],
      priceRanges: ["Até R$ 1k", "R$ 1k - R$ 5k", "R$ 5k - R$ 15k", "R$ 15k+"],
      highlights: ["Eletrônicos", "Wireless", "Pro Level"],
      featured: { 
        title: "Shimano Dura-Ace Di2", 
        price: "R$ 18.999", 
        badge: "Eletrônico",
        description: "O ápice da tecnologia Shimano"
      }
    }
  ];

  return (
    <NavigationMenu className="hidden lg:block">
      <NavigationMenuList className="space-x-2">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavigationMenuItem key={item.title}>
              <NavigationMenuTrigger className="h-10 px-4 text-sm font-medium hover:bg-accent/50 data-[active]:bg-accent/50 data-[state=open]:bg-accent/50 gap-2">
                <IconComponent className="w-4 h-4" />
                {item.title}
              </NavigationMenuTrigger>
              <NavigationMenuContent className="p-0 w-[900px] bg-background/95 backdrop-blur-sm border shadow-xl rounded-lg overflow-hidden">
                {/* Enhanced Featured Section */}
                <div className="bg-gradient-to-r from-primary/5 via-primary/3 to-secondary/5 p-6 border-b border-border/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="p-3 bg-primary/10 rounded-xl shadow-sm">
                          <Crown className="w-6 h-6 text-primary" />
                        </div>
                        <div className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs px-2 py-0.5 rounded-full font-semibold">
                          {item.featured.badge}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-bold text-lg text-foreground">{item.featured.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.featured.description}</p>
                        <p className="text-primary font-bold text-xl">{item.featured.price}</p>
                      </div>
                    </div>
                    <Button className="h-10 px-6 shadow-lg hover:shadow-xl transition-all duration-300 group">
                      Ver Produto
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </div>
                
                {/* Main Content - 4 Column Grid */}
                <div className="p-6">
                  <div className="grid grid-cols-4 gap-6">
                    {/* Categories Column */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-base text-foreground flex items-center gap-2 pb-2 border-b border-border/30">
                        <IconComponent className="w-4 h-4 text-primary" />
                        Categorias
                      </h4>
                      <div className="space-y-1.5">
                        {item.categories.slice(0, 8).map((category) => (
                          <NavigationMenuLink 
                            key={category}
                            className="block text-sm text-muted-foreground hover:text-primary hover:translate-x-2 transition-all duration-200 py-2 px-3 rounded-md hover:bg-accent/20 group relative"
                          >
                            <span className="relative z-10">{category}</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-md" />
                          </NavigationMenuLink>
                        ))}
                        {item.categories.length > 8 && (
                          <NavigationMenuLink className="block text-xs text-primary hover:text-primary/80 font-medium py-1 px-3 flex items-center gap-1">
                            <ArrowRight className="w-3 h-3" />
                            Ver mais +{item.categories.length - 8}
                          </NavigationMenuLink>
                        )}
                      </div>
                    </div>

                    {/* Brands Column */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-base text-foreground flex items-center gap-2 pb-2 border-b border-border/30">
                        <Star className="w-4 h-4 text-primary" />
                        Marcas Premium
                      </h4>
                      <div className="space-y-1.5">
                        {item.brands.map((brand) => (
                          <NavigationMenuLink 
                            key={brand}
                            className="block text-sm text-muted-foreground hover:text-primary hover:translate-x-2 transition-all duration-200 py-2 px-3 rounded-md hover:bg-accent/20 group relative"
                          >
                            <span className="relative z-10 font-medium">{brand}</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-md" />
                          </NavigationMenuLink>
                        ))}
                        <NavigationMenuLink className="block text-xs text-primary hover:text-primary/80 font-medium py-1 px-3 flex items-center gap-1">
                          <ArrowRight className="w-3 h-3" />
                          Todas as marcas
                        </NavigationMenuLink>
                      </div>
                    </div>

                    {/* Price Ranges Column */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-base text-foreground flex items-center gap-2 pb-2 border-b border-border/30">
                        <TrendingUp className="w-4 h-4 text-primary" />
                        Faixa de Preço
                      </h4>
                      <div className="space-y-1.5">
                        {item.priceRanges.map((range) => (
                          <NavigationMenuLink 
                            key={range}
                            className="block text-sm text-muted-foreground hover:text-primary hover:translate-x-2 transition-all duration-200 py-2 px-3 rounded-md hover:bg-accent/20 group relative"
                          >
                            <span className="relative z-10">{range}</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-md" />
                          </NavigationMenuLink>
                        ))}
                        <NavigationMenuLink className="block text-xs text-primary hover:text-primary/80 font-medium py-1 px-3 flex items-center gap-1">
                          <Percent className="w-3 h-3" />
                          Financiamento
                        </NavigationMenuLink>
                      </div>
                    </div>

                    {/* Highlights Column */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-base text-foreground flex items-center gap-2 pb-2 border-b border-border/30">
                        <Flame className="w-4 h-4 text-primary" />
                        Destaques
                      </h4>
                      <div className="space-y-1.5">
                        {item.highlights.map((highlight) => (
                          <NavigationMenuLink 
                            key={highlight}
                            className="block text-sm text-muted-foreground hover:text-primary hover:translate-x-2 transition-all duration-200 py-2 px-3 rounded-md hover:bg-accent/20 group relative"
                          >
                            <span className="relative z-10 font-medium">{highlight}</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-md" />
                          </NavigationMenuLink>
                        ))}
                        <div className="pt-2 space-y-1.5">
                          <NavigationMenuLink className="block text-xs text-accent hover:text-accent/80 font-semibold py-2 px-3 rounded-md bg-accent/10 hover:bg-accent/20 transition-all flex items-center gap-2">
                            <Flame className="w-3 h-3" />
                            Ofertas Especiais
                          </NavigationMenuLink>
                          <NavigationMenuLink className="block text-xs text-primary hover:text-primary/80 font-medium py-1 px-3 flex items-center gap-1">
                            <ShoppingBag className="w-3 h-3" />
                            Ver Tudo
                          </NavigationMenuLink>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Enhanced Footer Actions */}
                  <div className="border-t border-border/50 pt-4 mt-6 bg-gradient-to-r from-muted/20 to-transparent rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <NavigationMenuLink className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-accent/30 group">
                          <TrendingUp className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          Mais Vendidos
                        </NavigationMenuLink>
                        <div className="w-px h-6 bg-border/50"></div>
                        <NavigationMenuLink className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-accent/30 group">
                          <Award className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          Profissionais
                        </NavigationMenuLink>
                      </div>
                      <NavigationMenuLink className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-accent hover:text-accent/80 transition-colors rounded-lg bg-accent/10 hover:bg-accent/20">
                        Ver Toda Categoria
                        <ArrowRight className="w-4 h-4" />
                      </NavigationMenuLink>
                    </div>
                  </div>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          );
        })}
        
        {/* Enhanced Static Items */}
        <NavigationMenuItem>
          <NavigationMenuLink className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 hover:bg-accent/50 transition-colors gap-2">
            <ShoppingBag className="w-4 h-4" />
            Acessórios
          </NavigationMenuLink>
        </NavigationMenuItem>
        
        <NavigationMenuItem>
          <Button 
            variant="default" 
            size="sm" 
            className="h-10 bg-gradient-to-r from-accent via-accent to-accent/80 text-accent-foreground hover:from-accent/90 hover:via-accent/95 hover:to-accent/70 font-bold shadow-md hover:shadow-lg transition-all duration-300 group px-4"
          >
            <Flame className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
            Ofertas Quentes
          </Button>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
};

export default AdvancedNavigation;