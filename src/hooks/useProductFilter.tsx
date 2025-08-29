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
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadProducts();
    
    // Sync products on load if no product_collections exist
    syncProductsIfNeeded();
    
    // Listen for product updates from sync operations
    const handleProductsUpdate = () => {
      loadProducts();
    };

    window.addEventListener('productsUpdated', handleProductsUpdate);
    
    return () => {
      window.removeEventListener('productsUpdated', handleProductsUpdate);
    };
  }, []);

  const syncProductsIfNeeded = async () => {
    try {
      // Check if we have any product_collections
      const { count } = await supabase
        .from('product_collections')
        .select('*', { count: 'exact', head: true });

      const { count: productCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      console.log(`🔗 Product collections: ${count}, Products: ${productCount}`);

      // Trigger sync if no collections or very few compared to products
      if (count === 0 || (productCount && productCount > 0 && count < productCount * 0.1)) {
        console.log('🔄 Insufficient product collections found, triggering sync...');
        
        // Call the sync function
        const { data, error } = await supabase.functions.invoke('sync-shopify-products');
        
        if (error) {
          console.error('❌ Sync error:', error);
        } else {
          console.log('✅ Sync completed:', data);
          // Reload products after sync
          setTimeout(() => loadProducts(), 2000);
        }
      }
    } catch (error) {
      console.error('❌ Error checking sync need:', error);
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      
      // First load products
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('available', true)
        .order('updated_at', { ascending: false });

      if (productsError) {
        console.error('Error loading products:', productsError);
        return;
      }

      // Then load product collections separately
      const { data: collectionsData, error: collectionsError } = await supabase
        .from('product_collections')
        .select(`
          product_id,
          collection_id,
          collections!inner(
            shopify_collection_id,
            name
          )
        `);

      if (collectionsError) {
        console.error('Error loading collections:', collectionsError);
      }

      // Merge the data
      const productsWithCollections = (productsData || []).map(product => ({
        ...product,
        product_collections: collectionsData?.filter(pc => pc.product_id === product.id) || []
      }));

      console.log('📦 Loaded products with categories:', productsWithCollections.length);
      setProducts(productsWithCollections as Product[]);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filter by collection
    if (selectedCollection) {
      console.log('🔍 Filtering by collection:', selectedCollection);
      console.log('📦 Total products before filter:', products.length);
      console.log('🔗 Sample product collections:', products.slice(0, 3).map(p => ({
        title: p.title,
        collections: p.product_collections
      })));
      
      filtered = filtered.filter(product => {
        const hasCollection = product.product_collections?.some((pc: any) => 
          pc.collections?.shopify_collection_id === selectedCollection
        );
        
        if (hasCollection) {
          console.log('✅ Product matches collection:', product.title);
        }
        
        return hasCollection;
      });
      
      console.log('🔍 Filtered by collection:', selectedCollection, 'found:', filtered.length);
      
      // Debug: Show what collections each product has
      if (filtered.length === 0) {
        console.log('⚠️ No products found. Debug info:');
        console.log('Available products with collections:', products.slice(0, 5).map(p => ({
          title: p.title,
          collections: p.product_collections?.map((pc: any) => ({
            collection_id: pc.collection_id,
            shopify_id: pc.collections?.shopify_collection_id,
            name: pc.collections?.name
          }))
        })));
      }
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
  }, [products, selectedCollection, searchTerm]);

  const handleCollectionChange = (collectionId: string | null) => {
    console.log('🏷️ Collection filter changed:', collectionId);
    setSelectedCollection(collectionId);
  };

  const handleSearchChange = (term: string) => {
    console.log('🔍 Search filter changed:', term);
    setSearchTerm(term);
  };

  return {
    products: filteredProducts,
    allProducts: products,
    loading,
    selectedCollection,
    searchTerm,
    handleCollectionChange,
    handleSearchChange,
    productCount: filteredProducts.length,
    totalProductCount: products.length
  };
};