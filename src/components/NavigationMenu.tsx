import { 
  Flame, Bike, Wrench, ShoppingBag, Settings, Circle, Square, Dumbbell, 
  Shirt, Waves, Apple, Tag, BadgePercent, Grid3X3 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const AdvancedNavigation = () => {
  // Main menu items with simplified structure
  const mainMenuItems = [
    {
      title: "Bicicletas",
      icon: Bike,
      categories: [
        "Speed/Road", "Mountain Bike", "Gravel", "Urban/City", 
        "E-Bikes", "BMX", "Infantis", "Dobráveis"
      ]
    },
    {
      title: "Componentes",
      icon: Settings,
      categories: [
        "Groupsets", "Freios", "Câmbios", "Rodas", 
        "Pedais", "Guidões", "Selins", "Correntes"
      ]
    },
    {
      title: "Acessórios",
      icon: ShoppingBag,
      categories: [
        "Luzes", "Bombas", "Suportes", "Garrafas", 
        "Ciclocomputadores", "Travas", "Bolsas", "Ferramentas"
      ]
    },
    {
      title: "Vestuário",
      icon: Shirt,
      categories: [
        "Camisas", "Bermudas", "Capacetes", "Óculos", 
        "Luvas", "Sapatilhas", "Jaquetas", "Meias"
      ]
    },
    {
      title: "Ferramentas",
      icon: Wrench,
      categories: [
        "Chaves Allen", "Multiuso", "Suportes", "Lubrificantes", 
        "Limpeza", "Medidores", "Cortadores", "Kits Reparo"
      ]
    },
    {
      title: "Rodas",
      icon: Circle,
      categories: [
        "Rodas Speed", "Rodas MTB", "Aros", "Cubos", 
        "Pneus Road", "Pneus MTB", "Câmaras", "Tubeless"
      ]
    },
    {
      title: "Outlet",
      icon: BadgePercent,
      categories: [
        "Bicicletas", "Componentes", "Vestuário", "Acessórios", 
        "Fim de Linha", "Mostruário", "Seminovos", "Liquidação"
      ]
    }
  ];

  // Additional categories for "Mais Categorias" dropdown
  const additionalCategories = [
    {
      title: "Quadros",
      icon: Square,
      categories: ["Quadros Speed", "Quadros MTB", "Quadros Gravel", "Garfos"]
    },
    {
      title: "Rolo/Apoio",
      icon: Dumbbell,
      categories: ["Rolos de Treino", "Smart Trainers", "Suportes", "Acessórios"]
    },
    {
      title: "Natação",
      icon: Waves,
      categories: ["Óculos", "Toucas", "Maiôs", "Acessórios"]
    },
    {
      title: "Nutrição",
      icon: Apple,
      categories: ["Suplementos", "Géis", "Isotônicos", "Barras"]
    },
    {
      title: "Por Marcas",
      icon: Tag,
      categories: ["Shimano", "SRAM", "Pinarello", "Bianchi", "Scott", "Giant"]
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
              <NavigationMenuContent className="min-w-[420px] p-0 bg-background border border-border/50 shadow-2xl rounded-xl overflow-hidden z-[9999]">
                <div className="p-6 bg-gradient-to-br from-background to-accent/5">
                  <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/50">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <IconComponent className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground text-base">{item.title}</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {item.categories.map((category, index) => (
                      <NavigationMenuLink key={category} asChild>
                        <Link 
                          to={`/category/${category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                          className="group flex items-center gap-3 p-3 text-sm text-muted-foreground hover:text-foreground transition-all duration-200 rounded-lg hover:bg-accent/50 hover:shadow-sm border border-transparent hover:border-border/30"
                        >
                          <span className="flex items-center gap-3 w-full">
                            <div className="w-2 h-2 rounded-full bg-primary/40 group-hover:bg-primary group-hover:scale-125 transition-all duration-200" />
                            <span className="font-medium">{category}</span>
                          </span>
                        </Link>
                      </NavigationMenuLink>
                    ))}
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
          <NavigationMenuContent className="p-6 w-[500px] bg-background/95 backdrop-blur-sm border border-border shadow-xl rounded-lg z-[9999] relative">
            <div className="grid grid-cols-2 gap-6">
              {additionalCategories.map((category) => {
                const IconComponent = category.icon;
                return (
                  <div key={category.title} className="space-y-3">
                    <div className="flex items-center gap-2 font-semibold text-sm text-foreground border-b border-border pb-2">
                      <IconComponent className="w-4 h-4" />
                      {category.title}
                    </div>
                    <div className="space-y-1">
                      {category.categories.map((cat) => (
                        <NavigationMenuLink 
                          key={cat}
                          asChild
                        >
                          <Link 
                            to={`/category/${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                            className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1 px-2 rounded hover:bg-accent/50 hover:shadow-sm"
                          >
                            {cat}
                          </Link>
                        </NavigationMenuLink>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        
        {/* Ofertas Button */}
        <NavigationMenuItem>
          <Link to="/category/outlet">
            <Button 
              variant="default" 
              size="sm" 
              className="h-10 bg-destructive text-destructive-foreground hover:bg-destructive/90 font-bold shadow-sm hover:shadow-md transition-all duration-300 group px-4"
            >
              <Flame className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
              Ofertas
            </Button>
          </Link>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
};

export default AdvancedNavigation;