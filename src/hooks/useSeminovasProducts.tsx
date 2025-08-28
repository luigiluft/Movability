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
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔍 Loading SEMINOVAS products...');
      
      // First, find the SEMINOVAS category (case insensitive)
      const { data: seminovasCategory, error: categoryError } = await supabase
        .from('categories')
        .select('id, name, shopify_collection_id')
        .or('name.ilike.%seminova%,name.ilike.%SEMINOVA%')
        .limit(1)
        .single();

      if (categoryError) {
        console.warn('⚠️ SEMINOVAS category not found:', categoryError);
        
        // Fallback: try to find any category with "seminova" in the name
        const { data: categories, error: categoriesError } = await supabase
          .from('categories')
          .select('id, name, shopify_collection_id')
          .or('name.ilike.%seminova%,name.ilike.%SEMINOVA%');

        if (categoriesError || !categories || categories.length === 0) {
          console.log('📝 No SEMINOVAS category found, using empty products list');
          setProducts([]);
          setLoading(false);
          return;
        }
        
        // Use the first match
        const category = categories[0];
        console.log('✅ Found SEMINOVAS category:', category);
        
        return loadProductsFromCategory(category.id);
      }

      console.log('✅ Found SEMINOVAS category:', seminovasCategory);
      return loadProductsFromCategory(seminovasCategory.id);
      
    } catch (error) {
      console.error('❌ Error loading SEMINOVAS products:', error);
      setError('Erro ao carregar produtos seminovas');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const loadProductsFromCategory = async (categoryId: string) => {
    try {
      // Get products in the SEMINOVAS category
      const { data: productCollections, error: pcError } = await supabase
        .from('product_collections')
        .select('product_id')
        .eq('category_id', categoryId);

      if (pcError) {
        console.error('❌ Error loading product collections:', pcError);
        throw pcError;
      }

      if (!productCollections || productCollections.length === 0) {
        console.log('📝 No products found in SEMINOVAS category');
        setProducts([]);
        return;
      }

      console.log(`🔍 Found ${productCollections.length} products in SEMINOVAS category`);

      // Get the actual products
      const productIds = productCollections.map(pc => pc.product_id);
      
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds)
        .eq('available', true)
        .order('updated_at', { ascending: false });

      if (productsError) {
        console.error('❌ Error loading products:', productsError);
        throw productsError;
      }

      console.log(`✅ Loaded ${productsData?.length || 0} SEMINOVAS products`);
      setProducts(productsData || []);
      
    } catch (error) {
      console.error('❌ Error in loadProductsFromCategory:', error);
      throw error;
    }
  };

  useEffect(() => {
    loadSeminovasProducts();
    
    // Listen for product updates
    const handleProductsUpdate = () => {
      console.log('🔄 Products updated, reloading SEMINOVAS...');
      loadSeminovasProducts();
    };

    const handleCategoriesUpdate = () => {
      console.log('🔄 Categories updated, reloading SEMINOVAS...');
      loadSeminovasProducts();
    };

    window.addEventListener('productsUpdated', handleProductsUpdate);
    window.addEventListener('categoriesUpdated', handleCategoriesUpdate);
    
    return () => {
      window.removeEventListener('productsUpdated', handleProductsUpdate);
      window.removeEventListener('categoriesUpdated', handleCategoriesUpdate);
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