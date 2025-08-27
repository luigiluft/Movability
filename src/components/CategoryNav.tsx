import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Filter, X } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  shopify_collection_id: string;
  sort_order: number;
}

interface CategoryNavProps {
  selectedCategory?: string | null;
  onCategoryChange?: (categoryId: string | null) => void;
  productCount?: number;
}

export const CategoryNav = ({ selectedCategory, onCategoryChange, productCount }: CategoryNavProps) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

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
      
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .not('shopify_collection_id', 'is', null)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true });

      if (error) {
        console.error('Error loading categories:', error);
        return;
      }

      console.log('📂 Loaded categories with Shopify IDs:', data);
      setCategories(data || []);
    } catch (error) {
      console.error('Failed to load categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (categoryId: string | null) => {
    console.log('🏷️ Category clicked:', categoryId);
    console.log('📊 Available categories:', categories.map(c => ({ name: c.name, id: c.shopify_collection_id })));
    
    // Force a manual sync if no collections exist yet
    if (categories.length === 0) {
      console.log('🔄 No categories found, triggering manual sync...');
      triggerManualSync();
    }
    
    onCategoryChange?.(categoryId);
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
        // Reload categories after sync
        setTimeout(() => loadCategories(), 2000);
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
        <span className="text-sm text-muted-foreground">Carregando categorias...</span>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        <Filter className="h-5 w-5 mx-auto mb-2 opacity-50" />
        <p className="text-sm">Nenhuma categoria encontrada</p>
        <p className="text-xs mt-1">Execute a sincronização para carregar as categorias do Shopify</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          <span className="font-medium text-sm">Categorias</span>
          {productCount !== undefined && (
            <Badge variant="secondary" className="text-xs">
              {productCount} produtos{selectedCategory ? ' encontrados' : ''}
            </Badge>
          )}
        </div>
        {selectedCategory && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => handleCategoryClick(null)}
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
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => handleCategoryClick(null)}
            className="whitespace-nowrap"
          >
            Todos
          </Button>
          
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.shopify_collection_id ? "default" : "outline"}
              size="sm"
              onClick={() => handleCategoryClick(category.shopify_collection_id)}
              className="whitespace-nowrap"
            >
              {category.name}
            </Button>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};