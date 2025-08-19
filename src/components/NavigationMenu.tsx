import { 
  Flame, Bike, Wrench, ShoppingBag, Settings, Circle, Square, Dumbbell, 
  Shirt, Waves, Apple, Tag, BadgePercent, Grid3X3 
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
              <NavigationMenuContent className="p-6 w-[400px] bg-white border border-border shadow-lg rounded-lg z-50">
                <div className="grid grid-cols-2 gap-2">
                  {item.categories.map((category) => (
                    <NavigationMenuLink 
                      key={category}
                      className="block text-sm text-foreground hover:text-primary transition-colors py-2 px-3 rounded hover:bg-muted/50"
                    >
                      {category}
                    </NavigationMenuLink>
                  ))}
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
          <NavigationMenuContent className="p-6 w-[500px] bg-white border border-border shadow-lg rounded-lg z-50">
            <div className="grid grid-cols-2 gap-6">
              {additionalCategories.map((category) => {
                const IconComponent = category.icon;
                return (
                  <div key={category.title} className="space-y-3">
                    <div className="flex items-center gap-2 font-semibold text-sm text-foreground border-b pb-2">
                      <IconComponent className="w-4 h-4" />
                      {category.title}
                    </div>
                    <div className="space-y-1">
                      {category.categories.map((cat) => (
                        <NavigationMenuLink 
                          key={cat}
                          className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1 px-2 rounded hover:bg-muted/50"
                        >
                          {cat}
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
          <Button 
            variant="default" 
            size="sm" 
            className="h-10 bg-accent text-accent-foreground hover:bg-accent/90 font-bold shadow-sm hover:shadow-md transition-all duration-300 group px-4"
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