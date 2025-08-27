import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Product {
  id: string;
  title: string;
  price: number;
  compare_at_price?: number;
  available: boolean;
  vendor?: string;
  product_type?: string;
  tags: string[] | null;
  images: any;
  variants: any;
  shopify_id: string;
  created_at: string;
  updated_at: string;
  default_variant_id?: string;
  product_collections?: any;
}

export const useProductFilter = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadProducts();
    
    // Listen for product updates from sync operations
    const handleProductsUpdate = () => {
      loadProducts();
    };

    window.addEventListener('productsUpdated', handleProductsUpdate);
    
    return () => {
      window.removeEventListener('productsUpdated', handleProductsUpdate);
    };
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('products')
        .select(`
          *,
          product_collections(
            category_id,
            categories(
              shopify_collection_id,
              name
            )
          )
        `)
        .eq('available', true)
        .order('updated_at', { ascending: false });

      const { data, error } = await query;

      if (error) {
        console.error('Error loading products:', error);
        return;
      }

      console.log('📦 Loaded products with categories:', data?.length);
      setProducts((data || []) as Product[]);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(product => 
        product.product_collections?.some((pc: any) => 
          pc.categories?.shopify_collection_id === selectedCategory
        )
      );
      console.log('🔍 Filtered by category:', selectedCategory, 'found:', filtered.length);
    }

    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(searchLower) ||
        product.vendor?.toLowerCase().includes(searchLower) ||
        product.product_type?.toLowerCase().includes(searchLower) ||
        (product.tags && Array.isArray(product.tags) && product.tags.some(tag => tag.toLowerCase().includes(searchLower)))
      );
      console.log('🔍 Filtered by search:', searchTerm, 'found:', filtered.length);
    }

    return filtered;
  }, [products, selectedCategory, searchTerm]);

  const handleCategoryChange = (categoryId: string | null) => {
    console.log('🏷️ Category filter changed:', categoryId);
    setSelectedCategory(categoryId);
  };

  const handleSearchChange = (term: string) => {
    console.log('🔍 Search filter changed:', term);
    setSearchTerm(term);
  };

  return {
    products: filteredProducts,
    allProducts: products,
    loading,
    selectedCategory,
    searchTerm,
    handleCategoryChange,
    handleSearchChange,
    productCount: filteredProducts.length,
    totalProductCount: products.length
  };
};