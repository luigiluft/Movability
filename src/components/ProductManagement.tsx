import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Search, ExternalLink, Package, Tag, RotateCcw, Filter } from 'lucide-react';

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
}

interface Category {
  id: string;
  name: string;
  shopify_collection_id: string;
  sort_order: number;
  product_count?: number;
}

export const ProductManagement = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [shopifyConfig, setShopifyConfig] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load products
      const { data: productsData } = await supabase
        .from('products')
        .select('*')
        .order('updated_at', { ascending: false });

      // Load collections with product counts
      const { data: collectionsData } = await supabase
        .from('collections')
        .select(`
          *,
          product_collections(count)
        `)
        .not('shopify_collection_id', 'is', null)
        .order('sort_order', { ascending: true });

      // Load Shopify config
      const { data: configData } = await supabase
        .from('shopify_config')
        .select('*')
        .single();

      setProducts((productsData || []) as Product[]);
      setCategories(collectionsData?.map(cat => ({
        ...cat,
        product_count: Array.isArray(cat.product_collections) ? cat.product_collections.length : 0
      })) || []);
      setShopifyConfig(configData);
    } catch (error) {
      toast({
        title: 'Erro ao carregar dados',
        description: 'Não foi possível carregar os produtos e categorias.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const syncProducts = async () => {
    setLoading(true);
    try {
      console.log('🚀 Iniciando sync completo de produtos e collections...');
      const response = await supabase.functions.invoke('sync-shopify-products');
      
      if (response.error) throw response.error;

      console.log('✅ Sync response:', response.data);

      toast({
        title: 'Sincronização concluída!',
        description: `Produtos e collections sincronizados. ${response.data?.message || ''}`,
      });
      
      // Trigger window events to notify other components
      window.dispatchEvent(new CustomEvent('categoriesUpdated'));
      window.dispatchEvent(new CustomEvent('productsUpdated'));
      
      // Reload data after sync
      setTimeout(loadData, 2000);
    } catch (error) {
      console.error('❌ Sync error:', error);
      toast({
        title: 'Erro na sincronização',
        description: error instanceof Error ? error.message : 'Não foi possível sincronizar os produtos.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getShopifyProductUrl = (shopifyId: string) => {
    if (!shopifyConfig?.store_url) return '#';
    return `https://${shopifyConfig.store_url}/admin/products/${shopifyId}`;
  };

  const getShopifyCollectionUrl = (collectionId: string) => {
    if (!shopifyConfig?.store_url) return '#';
    return `https://${shopifyConfig.store_url}/admin/collections/${collectionId}`;
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.vendor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.product_type?.toLowerCase().includes(searchTerm.toLowerCase());

    if (selectedCategory === 'all') return matchesSearch;
    
    // This is a simplified filter - you might want to implement proper category filtering
    return matchesSearch;
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gerenciamento de Produtos</h2>
          <p className="text-muted-foreground">
            Visualize e gerencie seus produtos sincronizados do Shopify
          </p>
        </div>
        <Button onClick={syncProducts} disabled={loading}>
          <RotateCcw className="h-4 w-4 mr-2" />
          {loading ? 'Sincronizando...' : 'Sincronizar'}
        </Button>
      </div>

      <Tabs defaultValue="products" className="space-y-4">
        <TabsList>
          <TabsTrigger value="products">
            <Package className="h-4 w-4 mr-2" />
            Produtos ({products.length})
          </TabsTrigger>
          <TabsTrigger value="categories">
            <Tag className="h-4 w-4 mr-2" />
            Categorias ({categories.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Produtos</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Buscar produtos..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-64"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {filteredProducts.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>Nenhum produto encontrado</p>
                      <p className="text-sm mt-1">
                        {products.length === 0 
                          ? 'Execute a sincronização para carregar produtos'
                          : 'Tente ajustar os filtros de busca'
                        }
                      </p>
                    </div>
                  ) : (
                    filteredProducts.map((product) => (
                      <div key={product.id} className="border rounded-lg p-4 hover:bg-muted/50">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-medium">{product.title}</h3>
                              <Badge variant={product.available ? 'default' : 'secondary'}>
                                {product.available ? 'Disponível' : 'Indisponível'}
                              </Badge>
                              {product.vendor && (
                                <Badge variant="outline" className="text-xs">
                                  {product.vendor}
                                </Badge>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                              <span>Preço: {formatPrice(product.price)}</span>
                              {product.compare_at_price && product.compare_at_price > product.price && (
                                <span>De: <s>{formatPrice(product.compare_at_price)}</s></span>
                              )}
                              <span>Variantes: {Array.isArray(product.variants) ? product.variants.length : 0}</span>
                              <span>Imagens: {Array.isArray(product.images) ? product.images.length : 0}</span>
                            </div>

                            {product.tags && Array.isArray(product.tags) && product.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-2">
                                {product.tags.slice(0, 3).map((tag, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                                {product.tags.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{product.tags.length - 3}
                                  </Badge>
                                )}
                              </div>
                            )}

                            <p className="text-xs text-muted-foreground">
                              Atualizado: {new Date(product.updated_at).toLocaleString('pt-BR')}
                            </p>
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(getShopifyProductUrl(product.shopify_id), '_blank')}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Categorias / Collections</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {categories.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Tag className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>Nenhuma categoria encontrada</p>
                      <p className="text-sm mt-1">Execute a sincronização para carregar categorias</p>
                    </div>
                  ) : (
                    categories.map((category) => (
                      <div key={category.id} className="border rounded-lg p-4 hover:bg-muted/50">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{category.name}</h3>
                              <Badge variant="secondary" className="text-xs">
                                {category.product_count || 0} produtos
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Collection ID: {category.shopify_collection_id}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Ordem: {category.sort_order || 0}
                            </p>
                          </div>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(getShopifyCollectionUrl(category.shopify_collection_id), '_blank')}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};