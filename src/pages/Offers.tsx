import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Flame, Filter, Percent, TrendingDown, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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

const OffersPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('discount-high');
  const [filterBy, setFilterBy] = useState('all');
  
  const [vendors, setVendors] = useState<string[]>([]);

  useEffect(() => {
    loadOffers();
  }, []);

  useEffect(() => {
    applySorting();
  }, [sortBy, filterBy]);

  const loadOffers = async () => {
    setLoading(true);
    try {
      // Get products with compare_at_price (products on sale)
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .not('compare_at_price', 'is', null)
        .gt('compare_at_price', 0)
        .eq('available', true);

      if (error) {
        console.error('Error loading offers:', error);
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
      })).filter(product => product.compare_at_price! > product.price);

      setProducts(processedProducts);

      // Extract unique vendors for filtering
      const uniqueVendors = [...new Set(processedProducts.map(p => p.vendor).filter(Boolean))];
      setVendors(uniqueVendors);

    } catch (error) {
      console.error('Failed to load offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const applySorting = () => {
    let sortedProducts = [...products];

    // Filter by vendor
    if (filterBy !== 'all') {
      sortedProducts = sortedProducts.filter(product => product.vendor === filterBy);
    }

    // Sort products
    switch (sortBy) {
      case 'discount-high':
        sortedProducts.sort((a, b) => {
          const discountA = ((a.compare_at_price! - a.price) / a.compare_at_price!) * 100;
          const discountB = ((b.compare_at_price! - b.price) / b.compare_at_price!) * 100;
          return discountB - discountA;
        });
        break;
      case 'discount-low':
        sortedProducts.sort((a, b) => {
          const discountA = ((a.compare_at_price! - a.price) / a.compare_at_price!) * 100;
          const discountB = ((b.compare_at_price! - b.price) / b.compare_at_price!) * 100;
          return discountA - discountB;
        });
        break;
      case 'price-low':
        sortedProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        sortedProducts.sort((a, b) => b.price - a.price);
        break;
      case 'savings-high':
        sortedProducts.sort((a, b) => 
          (b.compare_at_price! - b.price) - (a.compare_at_price! - a.price)
        );
        break;
      default:
        break;
    }

    setProducts(sortedProducts);
  };

  const totalSavings = products.reduce((total, product) => 
    total + (product.compare_at_price! - product.price), 0
  );

  const averageDiscount = products.length > 0 
    ? products.reduce((total, product) => 
        total + ((product.compare_at_price! - product.price) / product.compare_at_price!) * 100, 0
      ) / products.length
    : 0;

  return (
    <>
      <Helmet>
        <title>Ofertas Especiais - Bike Shop</title>
        <meta name="description" content="Aproveite nossas ofertas especiais em produtos de ciclismo. Descontos imperdíveis em bicicletas, componentes e acessórios." />
      </Helmet>

      <Header />
      
      <main className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-destructive to-destructive/80 text-destructive-foreground py-12">
          <div className="container mx-auto px-4 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Flame className="w-8 h-8 animate-pulse" />
              <h1 className="text-4xl font-bold">Ofertas Especiais</h1>
              <Flame className="w-8 h-8 animate-pulse" />
            </div>
            <p className="text-xl mb-6 opacity-90">
              Descontos imperdíveis em produtos selecionados
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto">
              <Card className="bg-white/10 border-white/20 text-white">
                <CardContent className="p-4 text-center">
                  <Percent className="w-6 h-6 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{Math.round(averageDiscount)}%</p>
                  <p className="text-sm opacity-80">Desconto Médio</p>
                </CardContent>
              </Card>
              
              <Card className="bg-white/10 border-white/20 text-white">
                <CardContent className="p-4 text-center">
                  <TrendingDown className="w-6 h-6 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{formatPrice(totalSavings)}</p>
                  <p className="text-sm opacity-80">Economia Total</p>
                </CardContent>
              </Card>
              
              <Card className="bg-white/10 border-white/20 text-white">
                <CardContent className="p-4 text-center">
                  <Clock className="w-6 h-6 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{products.length}</p>
                  <p className="text-sm opacity-80">Produtos em Oferta</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <Card className="lg:col-span-1 h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Filtros
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Sort */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Ordenar por</Label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="discount-high">Maior Desconto</SelectItem>
                      <SelectItem value="discount-low">Menor Desconto</SelectItem>
                      <SelectItem value="savings-high">Maior Economia</SelectItem>
                      <SelectItem value="price-low">Menor Preço</SelectItem>
                      <SelectItem value="price-high">Maior Preço</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* Vendor Filter */}
                {vendors.length > 0 && (
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Marca</Label>
                    <Select value={filterBy} onValueChange={setFilterBy}>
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

                {/* Quick Stats */}
                <Card className="bg-muted/50">
                  <CardContent className="p-4">
                    <h4 className="font-medium mb-3">Sobre as Ofertas</h4>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p>• Produtos com até {Math.round(Math.max(...products.map(p => ((p.compare_at_price! - p.price) / p.compare_at_price!) * 100)))}% de desconto</p>
                      <p>• Economia de até {formatPrice(Math.max(...products.map(p => p.compare_at_price! - p.price)))}</p>
                      <p>• Ofertas válidas enquanto durarem os estoques</p>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>

            {/* Products Grid */}
            <div className="lg:col-span-3">
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    Produtos em Oferta
                  </h2>
                  <p className="text-muted-foreground">
                    {loading ? 'Carregando ofertas...' : `${products.length} produtos com desconto`}
                  </p>
                </div>
                
                <Badge variant="destructive" className="text-sm">
                  <Flame className="w-4 h-4 mr-1" />
                  Ofertas Limitadas
                </Badge>
              </div>

              {/* Products Grid */}
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : products.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {products.map((product) => {
                    const images = Array.isArray(product.images) ? product.images : [];
                    const mainImage = images.length > 0 ? (images[0].src || images[0]) : '/placeholder.svg';
                    const discount = Math.round(((product.compare_at_price! - product.price) / product.compare_at_price!) * 100);
                    
                    return (
                      <ProductCard
                        key={product.id}
                        id={product.id}
                        variantId={product.default_variant_id}
                        image={mainImage}
                        title={product.title}
                        description={product.description || ''}
                        price={product.price}
                        originalPrice={product.compare_at_price}
                        category={product.product_type || 'Produto'}
                        inStock={product.available}
                        discount={discount}
                        isHotDeal={discount >= 30}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Flame className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Nenhuma oferta disponível no momento
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Execute a sincronização para carregar as ofertas do Shopify
                  </p>
                  <Button onClick={() => window.location.href = '/admin'}>
                    Ir para Admin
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

export default OffersPage;