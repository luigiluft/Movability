import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface FeaturedSection {
  id: string;
  section_name: string;
  title: string;
  collection_id: string | null;
  is_active: boolean;
  sort_order: number;
  visual_theme?: string;
  layout_style?: string;
  accent_color?: string;
  spacing?: string;
  show_prices?: boolean;
  show_discount?: boolean;
  collections?: {
    id: string;
    name: string;
  };
}

interface Product {
  id: string;
  title: string;
  price: number;
  compare_at_price?: number;
  images?: any;
  available: boolean;
  vendor?: string;
  tags?: string[];
  variants?: any;
  description?: string;
  product_type?: string;
}

export const useFeaturedSections = () => {
  const [sections, setSections] = useState<FeaturedSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFeaturedSections = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: sectionsError } = await supabase
        .from('featured_sections')
        .select(`
          *,
          collections(id, name)
        `)
        .eq('is_active', true)
        .order('sort_order');

      if (sectionsError) throw sectionsError;
      setSections(data || []);
    } catch (error) {
      console.error('Error loading featured sections:', error);
      setError('Erro ao carregar seções em destaque');
      toast({
        title: "Erro",
        description: "Não foi possível carregar as seções em destaque",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadProductsForSection = async (collectionId: string): Promise<Product[]> => {
    try {
      // If no collectionId, load all products
      if (!collectionId) {
        const { data: products, error: productsError } = await supabase
          .from('products')
          .select('*')
          .eq('available', true)
          .order('title')
          .limit(12);

        if (productsError) throw productsError;
        return products || [];
      }

      // Get product IDs from product_collections
      const { data: productCollections, error: productCollectionsError } = await supabase
        .from('product_collections')
        .select('product_id')
        .eq('collection_id', collectionId);

      if (productCollectionsError) throw productCollectionsError;
      
      if (!productCollections || productCollections.length === 0) {
        return [];
      }

      const productIds = productCollections.map(pc => pc.product_id);
      
      // Get the products
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds)
        .eq('available', true)
        .order('title')
        .limit(12);

      if (productsError) throw productsError;
      return products || [];
    } catch (error) {
      console.error('Error loading products for section:', error);
      return [];
    }
  };

  useEffect(() => {
    loadFeaturedSections();

    // Listen for changes in featured_sections
    const channel = supabase
      .channel('featured_sections_changes')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'featured_sections' 
      }, () => {
        loadFeaturedSections();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    sections,
    loading,
    error,
    refetch: loadFeaturedSections,
    loadProductsForSection
  };
};