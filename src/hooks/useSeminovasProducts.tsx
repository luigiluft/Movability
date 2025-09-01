import { useState, useEffect } from 'react';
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
}

export const useSeminovasProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSeminovasProducts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔍 Loading seminovas products...');
      
      // First, find the seminovas collection
      const { data: seminovasCollection, error: collectionError } = await supabase
        .from('collections')
        .select('id, name, shopify_collection_id')
        .ilike('name', '%seminova%')
        .single();

      if (collectionError && collectionError.code !== 'PGRST116') {
        console.error('Error loading seminovas collection:', collectionError);
        throw collectionError;
      }

      let collectionId = seminovasCollection?.id;
      console.log('📂 Found seminovas collection:', seminovasCollection);

      // If no seminovas collection found, try "Componentes" as fallback
      if (!collectionId) {
        console.log('🔍 No seminovas collection found, trying Componentes...');
        const { data: componentesCollection, error: componentesError } = await supabase
          .from('collections')
          .select('id, name, shopify_collection_id')
          .ilike('name', '%componente%')
          .single();

        if (componentesError && componentesError.code !== 'PGRST116') {
          throw componentesError;
        }

        collectionId = componentesCollection?.id;
        console.log('📂 Found componentes collection:', componentesCollection);
      }

      if (!collectionId) {
        console.warn('⚠️ No seminovas or componentes collection found');
        setProducts([]);
        return;
      }

      // Load products from this collection
      const productsData = await loadProductsFromCollection(collectionId);
      setProducts(productsData);
      
      console.log(`✅ Loaded ${productsData.length} seminovas products`);
    } catch (error) {
      console.error('❌ Error loading seminovas products:', error);
      setError(error instanceof Error ? error.message : 'Erro ao carregar produtos');
    } finally {
      setLoading(false);
    }
  };

  const loadProductsFromCollection = async (collectionId: string) => {
    try {
      // First get product IDs from product_collections
      const { data: productCollections, error: pcError } = await supabase
        .from('product_collections')
        .select('product_id')
        .eq('collection_id', collectionId);

      if (pcError) {
        console.error('Error loading product collections:', pcError);
        throw pcError;
      }

      if (!productCollections || productCollections.length === 0) {
        console.log('📦 No products found in collection');
        return [];
      }

      // Then get the actual products
      const productIds = productCollections.map(pc => pc.product_id);
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds)
        .eq('available', true);

      if (productsError) {
        console.error('Error loading products:', productsError);
        throw productsError;
      }

      console.log(`📦 Found ${productsData?.length || 0} products in collection ${collectionId}`);
      return productsData || [];
    } catch (error) {
      console.error('Error in loadProductsFromCollection:', error);
      throw error;
    }
  };

  // Load products and set up real-time sync
  useEffect(() => {
    loadSeminovasProducts();

    // Listen for product updates
    const productChannel = supabase
      .channel('seminovas_products_updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'products'
      }, () => {
        loadSeminovasProducts();
      })
      .subscribe();

    // Listen for collection updates
    const collectionChannel = supabase
      .channel('seminovas_collections_updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'collections'
      }, () => {
        loadSeminovasProducts();
      })
      .subscribe();

    // Listen for product-collection relationship changes
    const productCollectionChannel = supabase
      .channel('seminovas_product_collections_updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'product_collections'
      }, () => {
        loadSeminovasProducts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(productChannel);
      supabase.removeChannel(collectionChannel);
      supabase.removeChannel(productCollectionChannel);
    };
  }, []);

  // Format products for display
  const formattedProducts = products.map(product => {
    const productImages = Array.isArray(product.images) ? product.images : [];
    const firstImage = productImages.length > 0 && typeof productImages[0] === 'object' && productImages[0] !== null 
      ? (productImages[0] as any).src || ''
      : '';
    
    const productPrice = product.price;
    const comparePrice = product.compare_at_price;

    const discountPercent = comparePrice && productPrice && comparePrice > productPrice
      ? Math.round(((comparePrice - productPrice) / comparePrice) * 100)
      : undefined;

    return {
      id: product.id,
      variantId: product.default_variant_id,
      productId: product.id,
      shopifyId: product.shopify_id,
      image: firstImage,
      category: product.product_type || "Seminovas",
      title: product.title,
      description: product.title,
      originalPrice: comparePrice && comparePrice > productPrice ? comparePrice : undefined,
      price: productPrice || 0,
      discount: discountPercent,
      isNew: new Date(product.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      inStock: product.available !== false,
      hasPrice: productPrice !== null && productPrice !== undefined,
      tags: product.tags || [],
      vendor: product.vendor,
      isSeminova: true
    };
  });

  return {
    products: formattedProducts,
    loading,
    error,
    refetch: loadSeminovasProducts,
    count: formattedProducts.length
  };
};