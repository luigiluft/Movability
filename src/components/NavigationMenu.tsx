import { 
  Flame, Star, TrendingUp, Zap, Award, Mountain, Route, Bike, Wrench, ShoppingBag, 
  Crown, ArrowRight, Percent, Settings, Lightbulb, Circle, Square, Dumbbell, 
  Shirt, Waves, Apple, Tag, BadgePercent, MoreHorizontal, Grid3X3 
} from "lucide-react";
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
  // Main visible menu items (8 items)
  const mainMenuItems = [
    {
      title: "Bicicletas",
      icon: Bike,
      categories: [
        "Speed/Road", "Mountain Bike", "Gravel/Adventure", "Urban/City", "E-Bikes Elétricas", 
        "BMX", "Infantis", "Dobráveis", "Fixed Gear", "Cyclocross"
      ],
      brands: ["Pinarello", "Bianchi", "Scott", "Giant", "Trek", "Specialized"],
      priceRanges: ["Até R$ 3k", "R$ 3k - R$ 10k", "R$ 10k - R$ 30k", "R$ 30k+"],
      highlights: ["Carbon Frame", "Disco Hidráulico", "Tubeless Ready"],
      featured: { 
        title: "Pinarello Prince Ultegra", 
        price: "R$ 22.999", 
        badge: "Premium",
        description: "Geometria de corrida com tecnologia F12"
      }
    },
    {
      title: "Componentes",
      icon: Settings,
      categories: [
        "Groupsets Completos", "Freios", "Câmbios", "Cassetes e Catracas", "Correntes", 
        "Pedivelas e Coroas", "Pedais", "Guidões e Mesas", "Selins", "Canotes"
      ],
      brands: ["Shimano", "SRAM", "Campagnolo", "FSA", "Race Face", "Thomson"],
      priceRanges: ["Até R$ 500", "R$ 500 - R$ 2k", "R$ 2k - R$ 8k", "R$ 8k+"],
      highlights: ["Eletrônico Di2", "Wireless AXS", "Hidráulico"],
      featured: { 
        title: "Shimano Ultegra Di2", 
        price: "R$ 8.999", 
        badge: "Eletrônico",
        description: "Precisão eletrônica de alto desempenho"
      }
    },
    {
      title: "Acessórios",
      icon: ShoppingBag,
      categories: [
        "Luzes e Sinalização", "Bombas", "Suportes e Bagageiros", "Garrafas e Hidratação", 
        "Ciclocomputadores", "Travas e Segurança", "Bolsas e Mochilas", "Ferramentas Portáteis",
        "Campainhas", "Espelhos"
      ],
      brands: ["CatEye", "Knog", "Topeak", "Blackburn", "Lezyne", "Garmin"],
      priceRanges: ["Até R$ 100", "R$ 100 - R$ 500", "R$ 500 - R$ 1.500", "R$ 1.500+"],
      highlights: ["LED Recarregável", "Impermeável", "Smart Connected"],
      featured: { 
        title: "Garmin Edge 830", 
        price: "R$ 2.899", 
        badge: "GPS",
        description: "Navegação avançada com métricas completas"
      }
    },
    {
      title: "Vestuário",
      icon: Shirt,
      categories: [
        "Camisas de Ciclismo", "Bermudas e Calças", "Capacetes", "Óculos", "Luvas", 
        "Sapatilhas", "Jaquetas", "Meias", "Roupa Íntima", "Acessórios"
      ],
      brands: ["Castelli", "Assos", "Rapha", "Pearl Izumi", "Giro", "Oakley"],
      priceRanges: ["Até R$ 200", "R$ 200 - R$ 800", "R$ 800 - R$ 2k", "R$ 2k+"],
      highlights: ["Tecnologia Dry-Fit", "Proteção UV", "Aerodinâmico"],
      featured: { 
        title: "Capacete Giro Aether", 
        price: "R$ 1.899", 
        badge: "MIPS",
        description: "Máxima proteção com ventilação superior"
      }
    },
    {
      title: "Ferramentas",
      icon: Wrench,
      categories: [
        "Chaves Allen e Torx", "Ferramentas Multiuso", "Suportes de Reparo", "Lubrificantes", 
        "Limpeza e Manutenção", "Medidores de Pressão", "Cortadores de Cabo", "Removedores",
        "Kits de Reparo", "Organizadores"
      ],
      brands: ["Park Tool", "Pedro's", "Topeak", "Lezyne", "Feedback Sports", "Weldtite"],
      priceRanges: ["Até R$ 50", "R$ 50 - R$ 200", "R$ 200 - R$ 800", "R$ 800+"],
      highlights: ["Kit Completo", "Profissional", "Portátil"],
      featured: { 
        title: "Park Tool PCS-10.2", 
        price: "R$ 1.299", 
        badge: "Profissional",
        description: "Suporte de reparo dobrável premium"
      }
    },
    {
      title: "Rodas",
      icon: Circle,
      categories: [
        "Rodas Speed/Road", "Rodas MTB", "Rodas Gravel", "Aros", "Cubos", 
        "Raios", "Pneus Road", "Pneus MTB", "Câmaras de Ar", "Tubeless"
      ],
      brands: ["Mavic", "DT Swiss", "Fulcrum", "Reynolds", "Zipp", "Continental"],
      priceRanges: ["Até R$ 800", "R$ 800 - R$ 3k", "R$ 3k - R$ 8k", "R$ 8k+"],
      highlights: ["Carbon Clincher", "Tubeless Ready", "Aerodinâmica"],
      featured: { 
        title: "Mavic Cosmic Pro Carbon", 
        price: "R$ 4.999", 
        badge: "Aero",
        description: "Performance aerodinâmica comprovada"
      }
    },
    {
      title: "Outlet",
      icon: BadgePercent,
      categories: [
        "Bicicletas em Promoção", "Componentes Outlet", "Vestuário Outlet", "Acessórios Outlet", "Fim de Linha", 
        "Mostruário", "Black Friday", "Liquidação", "Seminovos", "Demonstração"
      ],
      brands: ["Todas as Marcas", "Pinarello", "Bianchi", "Scott", "Shimano", "Castelli"],
      priceRanges: ["Até 30% Off", "30-50% Off", "50-70% Off", "70%+ Off"],
      highlights: ["Super Promoção", "Última Peça", "Imperdível"],
      featured: { 
        title: "Scott Addict RC Pro", 
        price: "R$ 18.999", 
        badge: "40% OFF",
        description: "De R$ 31.999 por apenas R$ 18.999"
      }
    }
  ];

  // Additional categories for "Mais Categorias" dropdown
  const additionalCategories = [
    {
      title: "Quadros",
      icon: Square,
      categories: [
        "Quadros Speed", "Quadros MTB", "Quadros Gravel", "Quadros Urban", "Garfos", 
        "Quadros Carbon", "Quadros Alumínio", "Quadros Aço", "Quadros Titânio", "Personalizados"
      ],
      brands: ["Pinarello", "Bianchi", "Scott", "Canyon", "Look", "Cervélo"],
      priceRanges: ["Até R$ 2k", "R$ 2k - R$ 8k", "R$ 8k - R$ 20k", "R$ 20k+"],
      highlights: ["Full Carbon", "Geometria Race", "Disc Brake"],
      featured: { 
        title: "Bianchi Oltre XR4", 
        price: "R$ 15.999", 
        badge: "Race Geometry",
        description: "Aerodinâmica italiana de classe mundial"
      }
    },
    {
      title: "Rolo/Apoio",
      icon: Dumbbell,
      categories: [
        "Rolos de Treino", "Smart Trainers", "Suportes de Bike", "Tapetes", "Ventiladores", 
        "Plataformas Rockers", "Acessórios Zwift", "Medidores de Potência", "Apps de Treino", "Suporte Roda"
      ],
      brands: ["Wahoo", "Tacx", "Elite", "Zwift", "TrainerRoad", "Saris"],
      priceRanges: ["Até R$ 800", "R$ 800 - R$ 3k", "R$ 3k - R$ 8k", "R$ 8k+"],
      highlights: ["Smart Connected", "Zwift Compatible", "Direct Drive"],
      featured: { 
        title: "Wahoo KICKR V5", 
        price: "R$ 6.999", 
        badge: "Smart Trainer",
        description: "Treino indoor de nível profissional"
      }
    },
    {
      title: "Natação",
      icon: Waves,
      categories: [
        "Óculos de Natação", "Toucas", "Maiôs e Sungas", "Pranchas de Treino", "Pull Buoys", 
        "Nadadeiras", "Snorkels", "Relógios Aquáticos", "Acessórios Piscina", "Proteção Solar"
      ],
      brands: ["Speedo", "Arena", "TYR", "Aqua Sphere", "Finis", "Garmin"],
      priceRanges: ["Até R$ 100", "R$ 100 - R$ 400", "R$ 400 - R$ 1k", "R$ 1k+"],
      highlights: ["Anti-Fog", "Triathlon", "Competição"],
      featured: { 
        title: "Óculos Speedo Fastskin", 
        price: "R$ 299", 
        badge: "Competição",
        description: "Visão hidrodinâmica para competidores"
      }
    },
    {
      title: "Nutrição",
      icon: Apple,
      categories: [
        "Suplementos", "Géis Energéticos", "Isotônicos", "Barras Energéticas", "Proteínas", 
        "Vitaminas", "Carboidratos", "Repositores", "Pré-Treino", "Pós-Treino"
      ],
      brands: ["Gatorade", "PowerBar", "GU", "Hammer", "Nutrend", "Probiótica"],
      priceRanges: ["Até R$ 50", "R$ 50 - R$ 200", "R$ 200 - R$ 500", "R$ 500+"],
      highlights: ["Natural", "Sem Açúcar", "High Performance"],
      featured: { 
        title: "GU Gel Variety Pack", 
        price: "R$ 89", 
        badge: "Energia Rápida",
        description: "Kit com 12 sabores diferentes para treino"
      }
    },
    {
      title: "Por Marcas",
      icon: Tag,
      categories: [
        "Shimano", "SRAM", "Pinarello", "Bianchi", "Scott", "Giant", 
        "Castelli", "Assos", "Garmin", "Wahoo", "Mavic", "Continental"
      ],
      brands: ["Ver Todas", "Nacionais", "Importadas", "Premium", "Entry Level", "Profissional"],
      priceRanges: ["Todas as Faixas", "Entrada", "Intermediário", "Premium"],
      highlights: ["Lançamentos", "Exclusivos", "Limitadas"],
      featured: { 
        title: "Coleção Pinarello 2024", 
        price: "Vários", 
        badge: "Nova Coleção",
        description: "Descubra toda linha italiana premium"
      }
    }
  ];

  return (
    <NavigationMenu className="hidden lg:block">
      <NavigationMenuList className="space-x-1">
        {/* Main Menu Items */}
        {mainMenuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavigationMenuItem key={item.title}>
              <NavigationMenuTrigger className="h-10 px-3 text-sm font-medium hover:bg-accent/50 data-[active]:bg-accent/50 data-[state=open]:bg-accent/50 gap-2">
                <IconComponent className="w-4 h-4" />
                {item.title}
              </NavigationMenuTrigger>
              <NavigationMenuContent className="p-0 w-[900px] bg-background/95 backdrop-blur-sm border shadow-xl rounded-lg overflow-hidden z-50">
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
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Lightbulb className="w-4 h-4 text-accent" />
                          <span>Não achou o que procura? <strong className="text-accent">Pergunte ao especialista</strong></span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Zap className="w-4 h-4 text-primary" />
                          <span><strong>Frete grátis</strong> acima de R$ 299</span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="shadow-sm hover:shadow-md transition-all">
                        Ver Catálogo Completo
                      </Button>
                    </div>
                  </div>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          );
        })}
        {/* Mais Categorias Dropdown */}
        <NavigationMenuItem>
          <NavigationMenuTrigger className="h-10 px-3 text-sm font-medium hover:bg-accent/50 data-[active]:bg-accent/50 data-[state=open]:bg-accent/50 gap-2">
            <Grid3X3 className="w-4 h-4" />
            Mais Categorias
          </NavigationMenuTrigger>
          <NavigationMenuContent className="p-0 w-[800px] bg-background/95 backdrop-blur-sm border shadow-xl rounded-lg overflow-hidden z-50">
            <div className="p-6">
              <h3 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                <Grid3X3 className="w-5 h-5 text-primary" />
                Categorias Adicionais
              </h3>
              <div className="grid grid-cols-5 gap-4">
                {additionalCategories.map((category) => {
                  const IconComponent = category.icon;
                  return (
                    <div key={category.title} className="space-y-3">
                      <div className="flex items-center gap-2 pb-2 border-b border-border/30">
                        <IconComponent className="w-4 h-4 text-primary" />
                        <h4 className="font-semibold text-sm text-foreground">{category.title}</h4>
                      </div>
                      <div className="space-y-2">
                        {category.categories.slice(0, 6).map((cat) => (
                          <NavigationMenuLink 
                            key={cat}
                            className="block text-xs text-muted-foreground hover:text-primary transition-colors py-1 px-2 rounded hover:bg-accent/10"
                          >
                            {cat}
                          </NavigationMenuLink>
                        ))}
                        <NavigationMenuLink className="block text-xs text-primary hover:text-primary/80 font-medium py-1 px-2 flex items-center gap-1">
                          <ArrowRight className="w-3 h-3" />
                          Ver todos
                        </NavigationMenuLink>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        
        {/* Ofertas Button */}
        <NavigationMenuItem>
          <Button 
            variant="default" 
            size="sm" 
            className="h-10 bg-gradient-to-r from-accent via-accent to-accent/80 text-accent-foreground hover:from-accent/90 hover:via-accent/95 hover:to-accent/70 font-bold shadow-md hover:shadow-lg transition-all duration-300 group px-4"
          >
            <Flame className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
            Ofertas
          </Button>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
};

export default AdvancedNavigation;