import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import SkeletonCard from '@/components/SkeletonCard';
import { supabase } from '@/integrations/supabase/client';
import { formatPrice } from '@/lib/shopify';

interface Product {
  id: string;
  title: string;
  description?: string;
  price: number;
  compare_at_price?: number;
  images: any;
  product_type?: string;
  vendor?: string;
  available: boolean;
  default_variant_id?: string;
}

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(query);
  const [sortBy, setSortBy] = useState('relevance');
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [selectedVendor, setSelectedVendor] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  
  const [vendors, setVendors] = useState<string[]>([]);
  const [productTypes, setProductTypes] = useState<string[]>([]);

  useEffect(() => {
    if (query) {
      setSearchQuery(query);
      searchProducts(query);
    } else {
      loadAllProducts();
    }
  }, [query]);

  useEffect(() => {
    applyFilters();
  }, [products, sortBy, priceRange, selectedVendor, selectedType]);

  const loadAllProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('available', true);

      if (error) {
        console.error('Load products error:', error);
        return;
      }

      const processedProducts = (data || []).map(product => ({
        id: product.id,
        title: product.title,
        description: product.description,
        price: product.price || 0,
        compare_at_price: product.compare_at_price,
        images: product.images,
        product_type: product.product_type,
        vendor: product.vendor,
        available: product.available,
        default_variant_id: product.default_variant_id,
      }));

      setProducts(processedProducts);

      // Extract unique vendors and product types for filters
      const uniqueVendors = [...new Set(processedProducts.map(p => p.vendor).filter(Boolean))];
      const uniqueTypes = [...new Set(processedProducts.map(p => p.product_type).filter(Boolean))];
      
      setVendors(uniqueVendors);
      setProductTypes(uniqueTypes);

    } catch (error) {
      console.error('Load products failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchProducts = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,product_type.ilike.%${searchTerm}%,vendor.ilike.%${searchTerm}%`)
        .eq('available', true);

      if (error) {
        console.error('Search error:', error);
        return;
      }

      const processedProducts = (data || []).map(product => ({
        id: product.id,
        title: product.title,
        description: product.description,
        price: product.price || 0,
        compare_at_price: product.compare_at_price,
        images: product.images,
        product_type: product.product_type,
        vendor: product.vendor,
        available: product.available,
        default_variant_id: product.default_variant_id,
      }));

      setProducts(processedProducts);

      // Extract unique vendors and product types for filters
      const uniqueVendors = [...new Set(processedProducts.map(p => p.vendor).filter(Boolean))];
      const uniqueTypes = [...new Set(processedProducts.map(p => p.product_type).filter(Boolean))];
      
      setVendors(uniqueVendors);
      setProductTypes(uniqueTypes);

    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Price filter
    filtered = filtered.filter(product => 
      product.price >= priceRange[0] && product.price <= priceRange[1]
    );

    // Vendor filter
    if (selectedVendor !== 'all') {
      filtered = filtered.filter(product => product.vendor === selectedVendor);
    }

    // Product type filter
    if (selectedType !== 'all') {
      filtered = filtered.filter(product => product.product_type === selectedType);
    }

    // Sorting
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name-az':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'name-za':
        filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
      default:
        // Keep original order (relevance)
        break;
    }

    setFilteredProducts(filtered);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery.trim() });
    }
  };

  const clearFilters = () => {
    setSortBy('relevance');
    setPriceRange([0, 5000]);
    setSelectedVendor('all');
    setSelectedType('all');
  };

  return (
    <>
      <Helmet>
        <title>{query ? `Busca: ${query}` : 'Buscar Produtos'} - Bike Shop</title>
        <meta name="description" content={`Resultados da busca por ${query}. Encontre os melhores produtos de ciclismo.`} />
      </Helmet>

      <Header />
      
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Search Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-4">
              {query ? `Resultados para "${query}"` : 'Todos os Produtos'}
            </h1>
            
            {/* Search Form */}
            <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar produtos..."
                  className="pl-10"
                />
              </div>
              <Button type="submit">Buscar</Button>
            </form>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <Card className="lg:col-span-1 h-fit">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Filtros
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="text-xs"
                  >
                    Limpar
                  </Button>
                </div>

                <div className="space-y-6">
                  {/* Sort */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Ordenar por</Label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="relevance">Relevância</SelectItem>
                        <SelectItem value="price-low">Menor Preço</SelectItem>
                        <SelectItem value="price-high">Maior Preço</SelectItem>
                        <SelectItem value="name-az">Nome A-Z</SelectItem>
                        <SelectItem value="name-za">Nome Z-A</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  {/* Price Range */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">
                      Faixa de Preço: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                    </Label>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      max={5000}
                      min={0}
                      step={50}
                      className="w-full"
                    />
                  </div>

                  <Separator />

                  {/* Vendor Filter */}
                  {vendors.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Marca</Label>
                      <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas as Marcas</SelectItem>
                          {vendors.map((vendor) => (
                            <SelectItem key={vendor} value={vendor}>
                              {vendor}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Product Type Filter */}
                  {productTypes.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Categoria</Label>
                      <Select value={selectedType} onValueChange={setSelectedType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas as Categorias</SelectItem>
                          {productTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            <div className="lg:col-span-3">
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-muted-foreground">
                    {loading ? 'Buscando...' : `${filteredProducts.length} produtos encontrados`}
                  </p>
                  {query && !loading && (
                    <Badge variant="secondary" className="mt-2">
                      Busca: {query}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Products Grid */}
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => {
                    const images = Array.isArray(product.images) ? product.images : [];
                    const mainImage = images.length > 0 ? (images[0].src || images[0]) : '/placeholder.svg';
                    
                    return (
                      <ProductCard
                        key={product.id}
                        id={product.id}
                        variantId={product.default_variant_id}
                        image={mainImage}
                        title={product.title}
                        description={product.description || ''}
                        price={product.price}
                        originalPrice={
                          product.compare_at_price && product.compare_at_price > product.price
                            ? product.compare_at_price
                            : undefined
                        }
                        category={product.product_type || 'Produto'}
                        inStock={product.available}
                        discount={
                          product.compare_at_price && product.price && product.compare_at_price > product.price
                            ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Nenhum produto encontrado
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Tente ajustar os filtros ou usar termos diferentes
                  </p>
                  <Button onClick={clearFilters} variant="outline">
                    Limpar Filtros
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default SearchPage;
