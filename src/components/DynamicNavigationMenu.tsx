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
import { useContentSync } from '@/hooks/useContentSync';

interface Collection {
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

const getIconForCollection = (collectionName: string) => {
  const name = collectionName.toLowerCase();
  for (const [key, icon] of Object.entries(iconMap)) {
    if (name.includes(key)) {
      return icon;
    }
  }
  return iconMap.default;
};

const DynamicNavigationMenu = () => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [navigationConfig, setNavigationConfig] = useState({
    selectedCollections: [] as string[],
    maxVisibleItems: 6,
    showIcons: true,
    displayStyle: 'horizontal'
  });

  // Enable real-time sync for navigation menu updates
  useContentSync({
    enableRealTime: true,
    onContentChange: () => {
      loadCollections();
      loadNavigationConfig();
    }
  });

  useEffect(() => {
    loadCollections();
    loadNavigationConfig();

    // Listen for collection updates from sync button
    const handleCollectionsUpdate = () => {
      loadCollections();
    };

    window.addEventListener('collectionsUpdated', handleCollectionsUpdate);
    
    return () => {
      window.removeEventListener('collectionsUpdated', handleCollectionsUpdate);
    };
  }, []);

  const loadCollections = async () => {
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
        console.error('Error loading collections:', error);
        setError('Erro ao carregar coleções');
        return;
      }

      const validCollections = (data || []).filter(col => col.shopify_collection_id);
      console.log('Loaded collections with Shopify IDs:', validCollections);
      setCollections(validCollections);
    } catch (error) {
      console.error('Failed to load collections:', error);
      setError('Falha ao carregar coleções');
    } finally {
      setLoading(false);
    }
  };

  const loadNavigationConfig = async () => {
    try {
      // Load navigation menu configuration
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section', 'navigation_menu')
        .eq('is_active', true);

      if (error) throw error;

      const config = { ...navigationConfig };
      
      data?.forEach(item => {
        console.log('Processing navigation config item:', item.key, item.value);
        switch (item.key) {
          case 'selected_collections':
            try {
              config.selectedCollections = Array.isArray(item.value) 
                ? item.value 
                : JSON.parse(item.value || '[]');
            } catch (e) {
              console.error('Error parsing selected_collections:', e);
              config.selectedCollections = [];
            }
            break;
          case 'max_visible_items':
            config.maxVisibleItems = parseInt(item.value) || 6;
            break;
          case 'show_icons':
            config.showIcons = item.value !== 'false';
            break;
          case 'display_style':
            config.displayStyle = item.value || 'horizontal';
            break;
        }
      });

      setNavigationConfig(config);
      console.log('Navigation config loaded:', config);
    } catch (error) {
      console.error('Error loading navigation config:', error);
    }
  };

  // Group collections for better navigation
  const groupedCollections = collections.reduce((acc, collection) => {
    const firstLetter = collection.name.charAt(0).toUpperCase();
    if (!acc[firstLetter]) {
      acc[firstLetter] = [];
    }
    acc[firstLetter].push(collection);
    return acc;
  }, {} as Record<string, Collection[]>);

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

  if (collections.length === 0) {
    return (
      <NavigationMenu className="hidden lg:block">
        <NavigationMenuList className="space-x-1">
          <NavigationMenuItem>
            <NavigationMenuTrigger className="h-10 px-3 text-sm font-medium text-muted-foreground">
              <Grid3X3 className="w-4 h-4 mr-2" />
              Sincronize as coleções
            </NavigationMenuTrigger>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <SyncButton />
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    );
  }

  // Filter collections based on admin configuration
  const filteredCollections = navigationConfig.selectedCollections.length > 0
    ? collections.filter(collection => navigationConfig.selectedCollections.includes(collection.id))
    : collections;
  
  // Get main collections (limit based on config)
  const maxVisible = navigationConfig.maxVisibleItems;
  const mainCollections = filteredCollections.slice(0, maxVisible);
  const additionalCollections = filteredCollections.slice(maxVisible);

  return (
    <NavigationMenu className="hidden lg:block">
      <NavigationMenuList className="space-x-1">
        {/* Main Collections */}
        {mainCollections.map((collection) => {
          const IconComponent = getIconForCollection(collection.name);
          return (
            <NavigationMenuItem key={collection.id}>
              <Link to={`/collection/${encodeURIComponent(collection.name)}`}>
                <Button 
                  variant="ghost" 
                  className="h-10 px-3 text-sm font-medium hover:bg-accent/50 gap-2"
                >
                  {navigationConfig.showIcons && <IconComponent className="w-4 h-4" />}
                  {collection.name}
                </Button>
              </Link>
            </NavigationMenuItem>
          );
        })}

        {/* Additional Collections Dropdown */}
        {additionalCollections.length > 0 && (
          <NavigationMenuItem>
            <NavigationMenuTrigger className="h-10 px-3 text-sm font-medium hover:bg-accent/50 data-[active]:bg-accent/50 data-[state=open]:bg-accent/50 gap-2">
              <Grid3X3 className="w-4 h-4" />
              Mais Coleções
            </NavigationMenuTrigger>
            <NavigationMenuContent className="p-6 w-[500px] bg-background/95 backdrop-blur-sm border border-border shadow-xl rounded-lg z-[9999]">
              <div className="grid grid-cols-2 gap-6 max-h-80 overflow-y-auto">
                {Object.entries(groupedCollections).map(([letter, collectionGroup]) => (
                  <div key={letter} className="space-y-3">
                    <div className="font-semibold text-sm text-foreground border-b border-border pb-2">
                      {letter}
                    </div>
                    <div className="space-y-1">
                      {collectionGroup.map((collection) => {
                        const IconComponent = getIconForCollection(collection.name);
                        return (
                           <NavigationMenuLink key={collection.id} asChild>
                            <Link 
                              to={`/collection/${encodeURIComponent(collection.name)}`}
                              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-1 px-2 rounded hover:bg-accent/50"
                            >
                               <span className="flex items-center gap-2">
                                 <IconComponent className="w-3 h-3 flex-shrink-0" />
                                 {collection.name}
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
          <Link to="/collection/outlet">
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