import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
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
import { useToast } from '@/hooks/use-toast';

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

interface SearchPageProps {
  collectionName?: string;
}

const SearchPage = ({ collectionName }: SearchPageProps) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<{id: string, name: string}[]>([]);
  const [currentCollection, setCurrentCollection] = useState<{id: string, name: string} | null>(null);

  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [selectedVendor, setSelectedVendor] = useState('');
  const [selectedType, setSelectedType] = useState('');
  
  const [vendors, setVendors] = useState<string[]>([]);
  const [productTypes, setProductTypes] = useState<string[]>([]);

  // Load categories first, then products
  useEffect(() => {
    loadCategories();
  }, []);

  // Handle URL changes and load products
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const query = searchParams.get('q');
    const collection = searchParams.get('collection') || collectionName;
    const vendor = searchParams.get('vendor');
    
    if (collection && categories.length > 0) {
      // Decode the collection name from URL
      const decodedCollection = decodeURIComponent(collection);
      setSelectedCategory(decodedCollection);
      findCollectionByName(decodedCollection);
    } else if (collectionName && categories.length > 0) {
      // Handle collection from URL parameter (for /collection/:name route)
      const decodedCollection = decodeURIComponent(collectionName);
      setSelectedCategory(decodedCollection);
      findCollectionByName(decodedCollection);
    } else if (!collection && !collectionName) {
      setCurrentCollection(null);
    }
    
    // Set vendor filter from URL
    if (vendor) {
      setSelectedVendor(decodeURIComponent(vendor));
    }
    
    if (query) {
      setSearchQuery(query);
      searchProducts(query);
    } else if (collection || collectionName) {
      const targetCollection = collection || collectionName;
      loadProductsByCategory(decodeURIComponent(targetCollection));
    } else {
      loadAllProducts();
    }
  }, [location.search, collectionName, categories]);

  useEffect(() => {
    applyFilters();
  }, [products, sortBy, priceRange, selectedVendor, selectedType]);

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('collections')
        .select('id, name')
        .not('shopify_collection_id', 'is', null)
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const findCollectionByName = (collectionName: string) => {
    const collection = categories.find(cat => 
      cat.name.toLowerCase() === collectionName.toLowerCase() ||
      cat.name.toLowerCase() === decodeURIComponent(collectionName).toLowerCase()
    );
    setCurrentCollection(collection || null);
  };

  const loadAllProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('available', true)
        .order('title');

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
      toast({
        title: "Erro ao carregar produtos",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadProductsByCategory = async (categoryName: string) => {
    setLoading(true);
    try {
      // First, find the collection by name
      const { data: collections, error: collectionsError } = await supabase
        .from('collections')
        .select('id, name')
        .ilike('name', categoryName)
        .limit(1);

      if (collectionsError) throw collectionsError;
      
      if (!collections || collections.length === 0) {
        console.log('Collection not found:', categoryName);
        setProducts([]);
        return;
      }

      const collectionId = collections[0].id;
      
      // Then, get product IDs from product_collections
      const { data: productCollections, error: productCollectionsError } = await supabase
        .from('product_collections')
        .select('product_id')
        .eq('collection_id', collectionId);

      if (productCollectionsError) throw productCollectionsError;
      
      if (!productCollections || productCollections.length === 0) {
        console.log('No products found for collection:', categoryName);
        setProducts([]);
        return;
      }

      const productIds = productCollections.map(pc => pc.product_id);
      
      // Finally, get the products
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds)
        .eq('available', true)
        .order('title');

      if (productsError) throw productsError;
      setProducts(products || []);
      
    } catch (error) {
      console.error('Error loading products by category:', error);
      toast({
        title: "Erro ao carregar produtos",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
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

      if (error) throw error;
      setProducts(data || []);

      // Extract unique vendors and product types for filters
      const uniqueVendors = [...new Set((data || []).map(p => p.vendor).filter(Boolean))];
      const uniqueTypes = [...new Set((data || []).map(p => p.product_type).filter(Boolean))];
      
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
    if (selectedVendor) {
      filtered = filtered.filter(product => product.vendor === selectedVendor);
    }

    // Product type filter
    if (selectedType) {
      filtered = filtered.filter(product => product.product_type === selectedType);
    }

    // Sorting
    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
      default:
        // Keep original order (relevance)
        break;
    }

    return filtered;
  };

  const handleSearch = (query: string) => {
    const params = new URLSearchParams(location.search);
    if (query) {
      params.set('q', query);
    } else {
      params.delete('q');
    }
    // Clear collection when searching
    params.delete('collection');
    navigate(`/busca?${params.toString()}`, { replace: true });
  };

  const handleCategoryFilter = (categoryName: string) => {
    if (categoryName && categoryName !== selectedCategory) {
      // Navigate to collection page
      navigate(`/collection/${encodeURIComponent(categoryName)}`, { replace: true });
    } else {
      // Navigate to general search page
      navigate('/busca', { replace: true });
    }
  };

  const clearFilters = () => {
    setSortBy('relevance');
    setPriceRange([0, 10000]);
    setSelectedVendor('');
    setSelectedType('');
    setSelectedCategory('');
    
    // Clear URL params
    navigate('/busca', { replace: true });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      handleSearch(searchQuery.trim());
    }
  };

  const filteredProducts = applyFilters();
  const query = searchParams.get('q') || '';
  const collection = searchParams.get('collection') || collectionName || '';
  
  // Get the display name for the collection
  const collectionDisplayName = currentCollection?.name || collection;

  return (
    <>
      <Helmet>
        <title>
          {collectionDisplayName ? `${collectionDisplayName} - Produtos` : query ? `Busca: ${query}` : 'Buscar Produtos'} - Bike Shop
        </title>
        <meta 
          name="description" 
          content={
            collectionDisplayName 
              ? `Produtos da coleção ${collectionDisplayName}. Encontre os melhores produtos de ciclismo.`
              : query 
                ? `Resultados da busca por "${query}". Encontre os melhores produtos de ciclismo.`
                : 'Busque produtos de ciclismo. Encontre bicicletas, componentes, acessórios e muito mais.'
          } 
        />
      </Helmet>

      <Header />
      
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Search Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-4">
              {collectionDisplayName 
                ? `Coleção: ${collectionDisplayName}` 
                : query 
                  ? `Resultados para "${query}"` 
                  : 'Todos os Produtos'
              }
            </h1>
            
            {/* Search Form */}
            <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-2xl">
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
                  <h2 className="text-lg font-semibold mb-4">Filtros</h2>
                  
                  {/* Category Filter */}
                  {categories.length > 0 && (
                    <div className="space-y-3 pb-6 border-b">
                      <Label className="text-sm font-medium">Coleção</Label>
                      <div className="space-y-2">
                        <Button
                          variant={!selectedCategory ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleCategoryFilter('')}
                          className="w-full justify-start text-left"
                        >
                          Todas as coleções
                        </Button>
                        {categories.map((category) => (
                          <Button
                            key={category.id}
                            variant={selectedCategory === category.name ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleCategoryFilter(category.name)}
                            className="w-full justify-start text-left"
                          >
                            {category.name}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Sort Options */}
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="sort" className="text-sm font-medium">
                        Ordenar por
                      </Label>
                      <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="relevance">Relevância</SelectItem>
                          <SelectItem value="price-asc">Menor preço</SelectItem>
                          <SelectItem value="price-desc">Maior preço</SelectItem>
                          <SelectItem value="name-asc">A-Z</SelectItem>
                          <SelectItem value="name-desc">Z-A</SelectItem>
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
                        max={10000}
                        min={0}
                        step={100}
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
                            <SelectValue placeholder="Todas as marcas" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Todas as Marcas</SelectItem>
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
                        <Label className="text-sm font-medium mb-2 block">Tipo</Label>
                        <Select value={selectedType} onValueChange={setSelectedType}>
                          <SelectTrigger>
                            <SelectValue placeholder="Todos os tipos" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Todos os Tipos</SelectItem>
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
                  {(query || collection) && !loading && (
                    <div className="flex gap-2 mt-2">
                      {query && (
                        <Badge variant="secondary">
                          Busca: {query}
                        </Badge>
                      )}
                       {collectionDisplayName && (
                        <Badge variant="secondary">
                          Coleção: {collectionDisplayName}
                        </Badge>
                      )}
                    </div>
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
                    {collection 
                      ? `Nenhum produto encontrado na coleção "${collection}"`
                      : 'Tente ajustar os filtros ou usar termos diferentes'
                    }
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
