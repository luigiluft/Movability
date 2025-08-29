import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Filter, X } from 'lucide-react';

interface Collection {
  id: string;
  name: string;
  shopify_collection_id: string;
  sort_order: number;
}

interface CollectionNavProps {
  selectedCollection?: string | null;
  onCollectionChange?: (collectionId: string | null) => void;
  productCount?: number;
}

export const CollectionNav = ({ selectedCollection, onCollectionChange, productCount }: CollectionNavProps) => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCollections();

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
      
      const { data, error } = await supabase
        .from('collections')
        .select('*')
        .not('shopify_collection_id', 'is', null)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true });

      if (error) {
        console.error('Error loading collections:', error);
        return;
      }

      console.log('📂 Loaded collections with Shopify IDs:', data);
      setCollections(data || []);
    } catch (error) {
      console.error('Failed to load collections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCollectionClick = (collectionId: string | null) => {
    console.log('🏷️ Collection clicked:', collectionId);
    console.log('📊 Available collections:', collections.map(c => ({ name: c.name, id: c.shopify_collection_id })));
    
    // Force a manual sync if no collections exist yet
    if (collections.length === 0) {
      console.log('🔄 No collections found, triggering manual sync...');
      triggerManualSync();
    }
    
    onCollectionChange?.(collectionId);
  };

  const triggerManualSync = async () => {
    try {
      setLoading(true);
      console.log('🚀 Triggering manual sync...');
      
      const { data, error } = await supabase.functions.invoke('sync-shopify-products');
      
      if (error) {
        console.error('❌ Manual sync error:', error);
      } else {
        console.log('✅ Manual sync completed:', data);
        // Reload collections after sync
        setTimeout(() => loadCollections(), 2000);
      }
    } catch (error) {
      console.error('❌ Manual sync exception:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-5 w-5 animate-spin mr-2" />
        <span className="text-sm text-muted-foreground">Carregando coleções...</span>
      </div>
    );
  }

  if (collections.length === 0) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        <Filter className="h-5 w-5 mx-auto mb-2 opacity-50" />
        <p className="text-sm">Nenhuma coleção encontrada</p>
        <p className="text-xs mt-1">Execute a sincronização para carregar as coleções do Shopify</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          <span className="font-medium text-sm">Coleções</span>
          {productCount !== undefined && (
            <Badge variant="secondary" className="text-xs">
              {productCount} produtos{selectedCollection ? ' encontrados' : ''}
            </Badge>
          )}
        </div>
        {selectedCollection && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => handleCollectionClick(null)}
            className="h-6 px-2 text-xs"
          >
            <X className="h-3 w-3 mr-1" />
            Limpar
          </Button>
        )}
      </div>
      
      <ScrollArea className="w-full">
        <div className="flex gap-2 pb-2">
          <Button
            variant={selectedCollection === null ? "default" : "outline"}
            size="sm"
            onClick={() => handleCollectionClick(null)}
            className="whitespace-nowrap"
          >
            Todos
          </Button>
          
          {collections.map((collection) => (
            <Button
              key={collection.id}
              variant={selectedCollection === collection.shopify_collection_id ? "default" : "outline"}
              size="sm"
              onClick={() => handleCollectionClick(collection.shopify_collection_id)}
              className="whitespace-nowrap"
            >
              {collection.name}
            </Button>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};