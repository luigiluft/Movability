import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, SlidersHorizontal } from 'lucide-react';
import { formatPrice } from '@/lib/shopify';

const Category = () => {
  const { category } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'title');
  const [priceRange, setPriceRange] = useState(searchParams.get('price') || 'all');

  // Get category data from Shopify collections
  const { data: categoryData } = useQuery({
    queryKey: ['category', category],
    queryFn: async () => {
      if (!category || category === 'todos') return null;
      
      // First try to match by shopify_collection_id (Shopify GID)
      let { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('shopify_collection_id', category)
        .maybeSingle();
      
      // If not found, try by name (fallback)
      if (!data && !error) {
        const { data: nameData, error: nameError } = await supabase
          .from('categories')
          .select('*')
          .ilike('name', `%${category}%`)
          .maybeSingle();
        
        data = nameData;
        error = nameError;
      }
      
      if (error) console.warn('Category not found:', error);
      return data;
    },
    enabled: !!category && category !== 'todos',
  });

  // Get products filtered by category
  const { data: products, isLoading } = useQuery({
    queryKey: ['products', category, categoryData?.id, sortBy, priceRange],
    queryFn: async () => {
      let productIds: string[] = [];

      // First, get product IDs for this category if we have one
      if (categoryData?.id) {
        const { data: productCollections } = await supabase
          .from('product_collections')
          .select('product_id')
          .eq('category_id', categoryData.id);
        
        productIds = productCollections?.map(pc => pc.product_id) || [];
      }

      // Build the main products query
      let query = supabase
        .from('products')
        .select('*')
        .eq('available', true)
        .not('price', 'is', null);

      // Apply category filtering
      if (categoryData?.id && productIds.length > 0) {
        // Use product IDs from the junction table
        query = query.in('id', productIds);
      } else if (category && category !== 'todos') {
        // Fallback to basic category filtering for non-synced categories
        query = query.or(`product_type.ilike.%${category}%,tags.cs.{${category}}`);
      }

      // Price filter
      if (priceRange !== 'all') {
        const [min, max] = priceRange.split('-').map(Number);
        if (max) {
          query = query.gte('price', min).lte('price', max);
        } else {
          query = query.gte('price', min);
        }
      }

      // Sorting
      switch (sortBy) {
        case 'price-asc':
          query = query.order('price', { ascending: true });
          break;
        case 'price-desc':
          query = query.order('price', { ascending: false });
          break;
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        default:
          query = query.order('title', { ascending: true });
      }

      const { data, error } = await query;
      if (error) {
        console.error('Products query error:', error);
        throw error;
      }
      
      return data?.map(product => {
        // Extract first image with proper format - handle JSON type safely
        let firstImage: string | undefined;
        if (product.images && Array.isArray(product.images) && product.images.length > 0) {
          const image = product.images[0] as any;
          firstImage = image?.src || image?.url;
        }

        return {
          id: product.id, // Use product ID for routing
          variantId: product.default_variant_id, // Use variant ID for cart operations
          productId: product.id,
          shopifyId: product.shopify_id,
          image: firstImage,
          title: product.title,
          description: product.description || '',
          price: Number(product.price),
          originalPrice: product.compare_at_price && product.compare_at_price > product.price ? Number(product.compare_at_price) : undefined,
          category: product.product_type || 'Produto',
          rating: 4.5,
          reviews: 12,
          inStock: product.available,
          isNew: false,
          isHotDeal: Boolean(product.compare_at_price && product.compare_at_price > product.price),
          discount: product.compare_at_price && product.compare_at_price > product.price ? Math.round((1 - Number(product.price) / Number(product.compare_at_price)) * 100) : 0,
          available: product.available,
          tags: product.tags
        };
      }) || [];
    },
    enabled: true,
  });

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set(key, value);
    setSearchParams(params);
  };

  const categoryTitle = category?.charAt(0).toUpperCase() + category?.slice(1) || 'Todos os Produtos';

  return (
    <>
      <Helmet>
        <title>{categoryTitle} - Bike Store</title>
        <meta name="description" content={`Encontre os melhores produtos em ${categoryTitle}. Bicicletas, componentes e acessórios das melhores marcas.`} />
      </Helmet>

      <Header />
      
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
            <span>Home</span>
            <span>/</span>
            <span className="text-foreground">{categoryTitle}</span>
          </nav>

          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">{categoryTitle}</h1>
            <p className="text-muted-foreground">
              Encontre os melhores produtos em nossa seleção
            </p>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8 p-4 bg-card rounded-lg">
            <div className="flex items-center gap-2 flex-1">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Filtros:</span>
            </div>
            
            <Select value={sortBy} onValueChange={(value) => {
              setSortBy(value);
              updateFilters('sort', value);
            }}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="title">Nome A-Z</SelectItem>
                <SelectItem value="price-asc">Menor Preço</SelectItem>
                <SelectItem value="price-desc">Maior Preço</SelectItem>
                <SelectItem value="newest">Mais Recentes</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priceRange} onValueChange={(value) => {
              setPriceRange(value);
              updateFilters('price', value);
            }}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Faixa de preço" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os preços</SelectItem>
                <SelectItem value="0-500">Até R$ 500</SelectItem>
                <SelectItem value="500-1000">R$ 500 - R$ 1.000</SelectItem>
                <SelectItem value="1000-2000">R$ 1.000 - R$ 2.000</SelectItem>
                <SelectItem value="2000">Acima de R$ 2.000</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-muted rounded-lg h-64 mb-4"></div>
                  <div className="h-4 bg-muted rounded mb-2"></div>
                  <div className="h-4 bg-muted rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  variantId={product.variantId}
                  title={product.title}
                  description={product.description}
                  price={product.price}
                  originalPrice={product.originalPrice}
                  image={product.image || '/placeholder.svg'}
                  category={product.category}
                  rating={product.rating}
                  reviews={product.reviews}
                  inStock={product.inStock}
                  isNew={product.isNew}
                  isHotDeal={product.isHotDeal}
                  discount={product.discount}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <SlidersHorizontal className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum produto encontrado</h3>
              <p className="text-muted-foreground mb-4">
                Tente ajustar os filtros ou explore outras categorias
              </p>
              <Button onClick={() => {
                setSortBy('title');
                setPriceRange('all');
                setSearchParams({});
              }}>
                Limpar Filtros
              </Button>
            </div>
          )}

          {/* Show results count */}
          {products && (
            <div className="mt-8 text-center text-sm text-muted-foreground">
              Mostrando {products.length} produto(s)
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default Category;