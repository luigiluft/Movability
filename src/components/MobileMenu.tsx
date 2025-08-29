import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ShoppingCart, User, Menu, X, Bike, Wrench, Package, Shirt, Settings, Zap, Mountain, Flame } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useShopify } from "@/contexts/ShopifyContext";
import { toast } from "sonner";

interface Collection {
  id: string;
  name: string;
  shopify_collection_id: string | null;
  sort_order: number | null;
}

const iconMap: Record<string, any> = {
  'bike': Bike,
  'bicicleta': Bike,
  'mtb': Mountain,
  'mountain': Mountain,
  'speed': Zap,
  'triathlon': Zap,
  'gravel': Mountain,
  'component': Wrench,
  'componente': Wrench,
  'acessorio': Package,
  'acessórios': Package,
  'vestuario': Shirt,
  'vestuário': Shirt,
  'ferramenta': Settings,
  'roda': Settings,
  'quadro': Settings,
  'default': Package
};

const getIconForCollection = (collectionName: string) => {
  const lowerName = collectionName.toLowerCase();
  for (const [key, icon] of Object.entries(iconMap)) {
    if (lowerName.includes(key)) {
      return icon;
    }
  }
  return iconMap.default;
};

const MobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { cartCount } = useShopify();

  useEffect(() => {
    loadCollections();
    
    // Listen for collection updates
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
        .order('sort_order', { ascending: true });

      if (error) throw error;
      
      setCollections(data || []);
    } catch (error) {
      console.error('Error loading collections:', error);
      setError('Erro ao carregar coleções');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/busca?q=${encodeURIComponent(searchTerm.trim())}`);
      setIsOpen(false);
      setSearchTerm('');
    }
  };

  const handleCollectionClick = (collection: Collection) => {
    if (collection.shopify_collection_id) {
      navigate(`/busca?collection=${encodeURIComponent(collection.name)}`);
    }
    setIsOpen(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:w-80 bg-background/95 backdrop-blur-md">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b">
            <h2 className="text-lg font-semibold">Menu</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-10 w-10"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Search */}
          <div className="py-4 border-b">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="O que você está procurando?"
                className="pl-10 w-full h-12"
              />
            </form>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4 overflow-y-auto">
            <div className="space-y-1">
              {/* All Products Link */}
              <Link
                to="/"
                className="flex items-center px-4 py-3 text-base font-medium hover:bg-primary/10 hover:text-primary rounded-md transition-colors min-h-[48px]"
                onClick={() => setIsOpen(false)}
              >
                <Package className="h-5 w-5 mr-3" />
                Todos os Produtos
              </Link>

              {loading ? (
                // Loading skeleton
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="px-4 py-3 flex items-center space-x-3">
                    <Skeleton className="h-5 w-5 rounded" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))
              ) : error ? (
                <div className="px-4 py-3 text-sm text-muted-foreground">
                  {error}
                </div>
              ) : collections.length === 0 ? (
                <div className="px-4 py-3 text-sm text-muted-foreground">
                  Nenhuma coleção encontrada. Execute um sync.
                </div>
              ) : (
                collections.map((collection) => {
                  const IconComponent = getIconForCollection(collection.name);
                  return (
                    <button
                      key={collection.id}
                      onClick={() => handleCollectionClick(collection)}
                      className="flex items-center w-full px-4 py-3 text-base font-medium hover:bg-primary/10 hover:text-primary rounded-md transition-colors text-left min-h-[48px]"
                    >
                      <IconComponent className="h-5 w-5 mr-3 flex-shrink-0" />
                      <span className="truncate">{collection.name}</span>
                    </button>
                  );
                })
              )}

              {/* Ofertas Button */}
              <Link
                to="/busca?collection=Outlet"
                className="flex items-center px-4 py-3 mt-4 bg-gradient-to-r from-destructive to-destructive/80 hover:from-destructive/90 hover:to-destructive/70 text-destructive-foreground rounded-md transition-all duration-200 min-h-[48px]"
                onClick={() => setIsOpen(false)}
              >
                <Flame className="h-5 w-5 mr-3" />
                Ofertas Quentes
              </Link>
            </div>
          </nav>

          {/* Actions */}
          <div className="border-t pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">PT | BR</span>
            </div>
            <div className="flex space-x-2">
              <Link to="/profile" className="flex-1">
                <Button variant="outline" size="sm" className="w-full h-12" onClick={() => setIsOpen(false)}>
                  <User className="h-4 w-4 mr-2" />
                  Perfil
                </Button>
              </Link>
              <Link to="/cart" className="flex-1">
                <Button variant="outline" size="sm" className="w-full h-12 relative" onClick={() => setIsOpen(false)}>
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Carrinho
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full text-xs w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
            <Link to="/auth">
              <Button variant="default" className="w-full h-12" onClick={() => setIsOpen(false)}>
                Entrar
              </Button>
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;