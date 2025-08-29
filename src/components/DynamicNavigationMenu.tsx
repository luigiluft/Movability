import { useState, useEffect } from 'react';
import { 
  Flame, Grid3X3, ShoppingBag, Settings, Circle, Square, Dumbbell, 
  Shirt, Waves, Apple, Tag, BadgePercent 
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
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from "@/components/ui/skeleton";
import SyncButton from './SyncButton';

interface Category {
  id: string;
  name: string;
  shopify_collection_id: string;
  sort_order: number;
}

const iconMap: Record<string, any> = {
  'seminovas': BadgePercent,
  'componentes': Settings,
  'teste collection': Grid3X3,
  'triatlons': Dumbbell,
  'óculos': ShoppingBag,
  'selim': Circle,
  'acessórios': ShoppingBag,
  'vestuário': Shirt,
  'outlet': BadgePercent,
  'default': Grid3X3
};

const getIconForCategory = (categoryName: string) => {
  const name = categoryName.toLowerCase();
  for (const [key, icon] of Object.entries(iconMap)) {
    if (name.includes(key)) {
      return icon;
    }
  }
  return iconMap.default;
};

const DynamicNavigationMenu = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCategories();

    // Listen for category updates from sync button
    const handleCategoriesUpdate = () => {
      loadCategories();
    };

    window.addEventListener('categoriesUpdated', handleCategoriesUpdate);
    
    return () => {
      window.removeEventListener('categoriesUpdated', handleCategoriesUpdate);
    };
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('collections')
        .select('*')
        .not('shopify_collection_id', 'is', null)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true });

      if (error) {
        console.error('Error loading categories:', error);
        setError('Erro ao carregar categorias');
        return;
      }

      const validCategories = (data || []).filter(cat => cat.shopify_collection_id);
      console.log('Loaded categories with Shopify IDs:', validCategories);
      setCategories(validCategories);
    } catch (error) {
      console.error('Failed to load categories:', error);
      setError('Falha ao carregar categorias');
    } finally {
      setLoading(false);
    }
  };

  // Group categories for better navigation
  const groupedCategories = categories.reduce((acc, category) => {
    const firstLetter = category.name.charAt(0).toUpperCase();
    if (!acc[firstLetter]) {
      acc[firstLetter] = [];
    }
    acc[firstLetter].push(category);
    return acc;
  }, {} as Record<string, Category[]>);

  if (loading) {
    return (
      <div className="hidden lg:block">
        <div className="flex space-x-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-24" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <NavigationMenu className="hidden lg:block">
        <NavigationMenuList className="space-x-1">
          <NavigationMenuItem>
            <NavigationMenuTrigger className="h-10 px-3 text-sm font-medium text-muted-foreground">
              <Grid3X3 className="w-4 h-4 mr-2" />
              Erro ao carregar
            </NavigationMenuTrigger>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link to="/admin">
              <Button variant="outline" size="sm" className="h-10">
                Configurar Shopify
              </Button>
            </Link>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    );
  }

  if (categories.length === 0) {
    return (
      <NavigationMenu className="hidden lg:block">
        <NavigationMenuList className="space-x-1">
          <NavigationMenuItem>
            <NavigationMenuTrigger className="h-10 px-3 text-sm font-medium text-muted-foreground">
              <Grid3X3 className="w-4 h-4 mr-2" />
              Sincronize as categorias
            </NavigationMenuTrigger>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <SyncButton />
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    );
  }

  // Get main categories (limit to avoid overcrowding)
  const mainCategories = categories.slice(0, 6);
  const additionalCategories = categories.slice(6);

  return (
    <NavigationMenu className="hidden lg:block">
      <NavigationMenuList className="space-x-1">
        {/* Main Categories */}
        {mainCategories.map((category) => {
          const IconComponent = getIconForCategory(category.name);
          return (
            <NavigationMenuItem key={category.id}>
              <Link to={`/busca?categoria=${encodeURIComponent(category.name)}`}>
                <Button 
                  variant="ghost" 
                  className="h-10 px-3 text-sm font-medium hover:bg-accent/50 gap-2"
                >
                  <IconComponent className="w-4 h-4" />
                  {category.name}
                </Button>
              </Link>
            </NavigationMenuItem>
          );
        })}

        {/* Additional Categories Dropdown */}
        {additionalCategories.length > 0 && (
          <NavigationMenuItem>
            <NavigationMenuTrigger className="h-10 px-3 text-sm font-medium hover:bg-accent/50 data-[active]:bg-accent/50 data-[state=open]:bg-accent/50 gap-2">
              <Grid3X3 className="w-4 h-4" />
              Mais Categorias
            </NavigationMenuTrigger>
            <NavigationMenuContent className="p-6 w-[500px] bg-background/95 backdrop-blur-sm border border-border shadow-xl rounded-lg z-[9999]">
              <div className="grid grid-cols-2 gap-6 max-h-80 overflow-y-auto">
                {Object.entries(groupedCategories).map(([letter, categoryGroup]) => (
                  <div key={letter} className="space-y-3">
                    <div className="font-semibold text-sm text-foreground border-b border-border pb-2">
                      {letter}
                    </div>
                    <div className="space-y-1">
                      {categoryGroup.map((category) => {
                        const IconComponent = getIconForCategory(category.name);
                        return (
                          <NavigationMenuLink key={category.id} asChild>
                            <Link 
                              to={`/busca?categoria=${encodeURIComponent(category.name)}`}
                              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-1 px-2 rounded hover:bg-accent/50"
                            >
                              <span className="flex items-center gap-2">
                                <IconComponent className="w-3 h-3 flex-shrink-0" />
                                {category.name}
                              </span>
                            </Link>
                          </NavigationMenuLink>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        )}
        
        {/* Ofertas Button */}
        <NavigationMenuItem>
          <Link to="/ofertas">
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

export default DynamicNavigationMenu;