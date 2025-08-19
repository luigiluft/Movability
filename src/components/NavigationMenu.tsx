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
              <NavigationMenuContent className="p-0 w-[950px] bg-gradient-to-br from-background via-background/98 to-background/95 backdrop-blur-xl border border-border/20 shadow-2xl rounded-2xl overflow-hidden z-50">
                {/* Premium Featured Section */}
                <div className="relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/8 via-primary/4 to-accent/6"></div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-radial from-primary/10 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
                  <div className="relative p-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="relative group">
                          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl blur-sm group-hover:blur-none transition-all duration-300"></div>
                          <div className="relative p-4 bg-gradient-to-br from-background/80 to-background/60 backdrop-blur-sm rounded-2xl border border-primary/20 shadow-lg">
                            <Crown className="w-8 h-8 text-primary" />
                          </div>
                          <div className="absolute -top-2 -right-2 bg-gradient-to-r from-accent to-accent/80 text-accent-foreground text-xs px-3 py-1 rounded-full font-bold shadow-lg animate-pulse">
                            {item.featured.badge}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h3 className="font-bold text-xl text-foreground tracking-tight">{item.featured.title}</h3>
                          <p className="text-muted-foreground leading-relaxed max-w-sm">{item.featured.description}</p>
                          <div className="flex items-center gap-3">
                            <p className="text-primary font-bold text-2xl">{item.featured.price}</p>
                            <div className="flex items-center gap-1 text-accent text-sm font-medium">
                              <Star className="w-4 h-4 fill-current" />
                              <span>4.9</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <Button className="h-12 px-8 bg-gradient-to-r from-primary via-primary to-primary/90 hover:from-primary/90 hover:via-primary/95 hover:to-primary/80 shadow-xl hover:shadow-2xl transition-all duration-300 group rounded-xl font-semibold">
                        Ver Produto
                        <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-2 transition-transform duration-200" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Enhanced Main Content Grid */}
                <div className="p-8 bg-gradient-to-b from-background/50 to-background">
                  <div className="grid grid-cols-4 gap-8">
                    {/* Categories Column */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-3 pb-3 border-b-2 border-gradient-to-r from-primary/30 to-transparent">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <IconComponent className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="font-bold text-base text-foreground">Categorias</h4>
                      </div>
                      <div className="space-y-2">
                        {item.categories.slice(0, 8).map((category) => (
                          <NavigationMenuLink 
                            key={category}
                            className="group block text-sm text-muted-foreground hover:text-foreground transition-all duration-300 py-3 px-4 rounded-xl hover:bg-gradient-to-r hover:from-primary/10 hover:to-accent/5 border border-transparent hover:border-primary/20 hover:shadow-lg hover:shadow-primary/10 relative overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative flex items-center justify-between">
                              <span className="font-medium">{category}</span>
                              <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200" />
                            </div>
                          </NavigationMenuLink>
                        ))}
                        {item.categories.length > 8 && (
                          <NavigationMenuLink className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-semibold py-2 px-4 rounded-lg bg-primary/5 hover:bg-primary/10 transition-all border border-primary/20">
                            <ArrowRight className="w-4 h-4" />
                            Ver mais +{item.categories.length - 8}
                          </NavigationMenuLink>
                        )}
                      </div>
                    </div>

                    {/* Brands Column */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-3 pb-3 border-b-2 border-gradient-to-r from-accent/30 to-transparent">
                        <div className="p-2 bg-accent/10 rounded-lg">
                          <Star className="w-5 h-5 text-accent" />
                        </div>
                        <h4 className="font-bold text-base text-foreground">Marcas Premium</h4>
                      </div>
                      <div className="space-y-2">
                        {item.brands.map((brand) => (
                          <NavigationMenuLink 
                            key={brand}
                            className="group block text-sm text-muted-foreground hover:text-foreground transition-all duration-300 py-3 px-4 rounded-xl hover:bg-gradient-to-r hover:from-accent/10 hover:to-primary/5 border border-transparent hover:border-accent/20 hover:shadow-lg hover:shadow-accent/10 relative overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative flex items-center justify-between">
                              <span className="font-semibold">{brand}</span>
                              <Star className="w-4 h-4 opacity-0 group-hover:opacity-100 fill-current text-accent transition-all duration-200" />
                            </div>
                          </NavigationMenuLink>
                        ))}
                        <NavigationMenuLink className="flex items-center gap-2 text-sm text-accent hover:text-accent/80 font-semibold py-2 px-4 rounded-lg bg-accent/5 hover:bg-accent/10 transition-all border border-accent/20">
                          <Star className="w-4 h-4" />
                          Todas as marcas
                        </NavigationMenuLink>
                      </div>
                    </div>

                    {/* Price Ranges Column */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-3 pb-3 border-b-2 border-gradient-to-r from-primary/30 to-transparent">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <TrendingUp className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="font-bold text-base text-foreground">Faixa de Preço</h4>
                      </div>
                      <div className="space-y-2">
                        {item.priceRanges.map((range) => (
                          <NavigationMenuLink 
                            key={range}
                            className="group block text-sm text-muted-foreground hover:text-foreground transition-all duration-300 py-3 px-4 rounded-xl hover:bg-gradient-to-r hover:from-primary/10 hover:to-accent/5 border border-transparent hover:border-primary/20 hover:shadow-lg hover:shadow-primary/10 relative overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative flex items-center justify-between">
                              <span className="font-medium">{range}</span>
                              <TrendingUp className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all duration-200" />
                            </div>
                          </NavigationMenuLink>
                        ))}
                        <NavigationMenuLink className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-semibold py-2 px-4 rounded-lg bg-primary/5 hover:bg-primary/10 transition-all border border-primary/20">
                          <Percent className="w-4 h-4" />
                          Financiamento 12x
                        </NavigationMenuLink>
                      </div>
                    </div>

                    {/* Highlights Column */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-3 pb-3 border-b-2 border-gradient-to-r from-accent/30 to-transparent">
                        <div className="p-2 bg-accent/10 rounded-lg">
                          <Flame className="w-5 h-5 text-accent" />
                        </div>
                        <h4 className="font-bold text-base text-foreground">Destaques</h4>
                      </div>
                      <div className="space-y-2">
                        {item.highlights.map((highlight) => (
                          <NavigationMenuLink 
                            key={highlight}
                            className="group block text-sm text-muted-foreground hover:text-foreground transition-all duration-300 py-3 px-4 rounded-xl hover:bg-gradient-to-r hover:from-accent/10 hover:to-primary/5 border border-transparent hover:border-accent/20 hover:shadow-lg hover:shadow-accent/10 relative overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative flex items-center justify-between">
                              <span className="font-semibold">{highlight}</span>
                              <Flame className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all duration-200" />
                            </div>
                          </NavigationMenuLink>
                        ))}
                        <div className="pt-3 space-y-2">
                          <NavigationMenuLink className="group flex items-center gap-3 text-sm text-accent hover:text-accent-foreground font-bold py-3 px-4 rounded-xl bg-gradient-to-r from-accent/20 to-accent/10 hover:from-accent hover:to-accent/90 transition-all border border-accent/30 hover:border-accent shadow-lg hover:shadow-xl">
                            <Flame className="w-4 h-4 group-hover:scale-110 transition-transform" />
                            Ofertas Relâmpago
                          </NavigationMenuLink>
                          <NavigationMenuLink className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-semibold py-2 px-4 rounded-lg bg-primary/5 hover:bg-primary/10 transition-all border border-primary/20">
                            <ShoppingBag className="w-4 h-4" />
                            Ver Catálogo Completo
                          </NavigationMenuLink>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Premium Footer Section */}
                  <div className="mt-8 pt-6 border-t border-gradient-to-r from-border/50 to-transparent">
                    <div className="bg-gradient-to-r from-muted/10 via-background/50 to-muted/10 rounded-2xl p-6 border border-border/30 shadow-inner">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-8">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-accent/10 rounded-lg">
                              <Lightbulb className="w-5 h-5 text-accent" />
                            </div>
                            <div>
                              <span className="text-sm text-muted-foreground">Dúvidas?</span>
                              <div className="font-semibold text-accent">Fale com especialista</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg">
                              <Zap className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <span className="text-sm text-muted-foreground">Frete grátis</span>
                              <div className="font-semibold text-primary">Acima de R$ 299</div>
                            </div>
                          </div>
                        </div>
                        <Button className="bg-gradient-to-r from-primary via-primary to-primary/90 hover:from-primary/90 hover:via-primary/95 hover:to-primary/80 shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl px-6 py-3 font-semibold">
                          Ver Todos os Produtos
                        </Button>
                      </div>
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
          <NavigationMenuContent className="p-0 w-[850px] bg-gradient-to-br from-background via-background/98 to-background/95 backdrop-blur-xl border border-border/20 shadow-2xl rounded-2xl overflow-hidden z-50">
            <div className="p-8 bg-gradient-to-b from-background/50 to-background">
              <div className="flex items-center gap-4 mb-8 pb-4 border-b border-gradient-to-r from-border/30 to-transparent">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Grid3X3 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Mais Categorias</h3>
                  <p className="text-sm text-muted-foreground">Explore nossa linha completa de produtos</p>
                </div>
              </div>
              
              <div className="grid grid-cols-5 gap-6">
                {additionalCategories.map((category) => {
                  const IconComponent = category.icon;
                  return (
                    <div key={category.title} className="space-y-4">
                      <div className="flex items-center gap-3 pb-3 border-b-2 border-gradient-to-r from-primary/30 to-transparent">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <IconComponent className="w-4 h-4 text-primary" />
                        </div>
                        <h4 className="font-semibold text-sm text-foreground">{category.title}</h4>
                      </div>
                      <div className="space-y-2">
                        {category.categories.slice(0, 6).map((cat) => (
                          <NavigationMenuLink 
                            key={cat}
                            className="group block text-xs text-muted-foreground hover:text-foreground transition-all duration-300 py-2 px-3 rounded-lg hover:bg-gradient-to-r hover:from-primary/10 hover:to-accent/5 border border-transparent hover:border-primary/20 hover:shadow-sm relative overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <span className="relative font-medium">{cat}</span>
                          </NavigationMenuLink>
                        ))}
                        <NavigationMenuLink className="flex items-center gap-2 text-xs text-primary hover:text-primary/80 font-semibold py-2 px-3 rounded-lg bg-primary/5 hover:bg-primary/10 transition-all border border-primary/20 group">
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                          Ver todos
                        </NavigationMenuLink>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Premium Footer for Additional Categories */}
              <div className="mt-8 pt-6 border-t border-gradient-to-r from-border/50 to-transparent">
                <div className="bg-gradient-to-r from-muted/10 via-background/50 to-muted/10 rounded-xl p-4 border border-border/30 shadow-inner">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Tag className="w-4 h-4 text-primary" />
                        <span>Mais de <strong className="text-primary">500 produtos</strong> disponíveis</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Star className="w-4 h-4 text-accent fill-current" />
                        <span>Avaliação <strong className="text-accent">4.8/5</strong> pelos clientes</span>
                      </div>
                    </div>
                    <Button variant="outline" className="shadow-sm hover:shadow-md transition-all rounded-lg px-4 py-2 font-medium">
                      Explorar Tudo
                    </Button>
                  </div>
                </div>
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