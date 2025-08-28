import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  ExternalLink, 
  Package, 
  RotateCcw, 
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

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

interface ProductsTableProps {
  shopifyConfig: any;
}

export const ProductsTable = ({ shopifyConfig }: ProductsTableProps) => {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVendor, setSelectedVendor] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<keyof Product>('updated_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const itemsPerPage = 10;

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    const handleProductsUpdated = () => {
      loadProducts();
    };

    window.addEventListener('productsUpdated', handleProductsUpdated);
    return () => {
      window.removeEventListener('productsUpdated', handleProductsUpdated);
    };
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data: productsData } = await supabase
        .from('products')
        .select('*')
        .order('updated_at', { ascending: false });

      setProducts(productsData || []);
    } catch (error) {
      toast({
        title: 'Erro ao carregar produtos',
        description: 'Não foi possível carregar a lista de produtos.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const syncProducts = async () => {
    setLoading(true);
    try {
      const response = await supabase.functions.invoke('sync-shopify-products');
      
      if (response.error) throw response.error;

      toast({
        title: 'Sincronização concluída!',
        description: 'Produtos sincronizados com sucesso.',
      });
      
      window.dispatchEvent(new CustomEvent('productsUpdated'));
      loadProducts();
    } catch (error) {
      toast({
        title: 'Erro na sincronização',
        description: error instanceof Error ? error.message : 'Não foi possível sincronizar.',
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

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const getUniqueVendors = () => {
    const vendors = products
      .map(p => p.vendor)
      .filter((v, i, arr) => v && arr.indexOf(v) === i);
    return vendors;
  };

  const handleSort = (field: keyof Product) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const getSortIcon = (field: keyof Product) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? 
      <TrendingUp className="h-3 w-3 ml-1" /> : 
      <TrendingDown className="h-3 w-3 ml-1" />;
  };

  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.vendor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.product_type?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesVendor = selectedVendor === 'all' || product.vendor === selectedVendor;
      const matchesAvailability = selectedAvailability === 'all' || 
        (selectedAvailability === 'available' && product.available) ||
        (selectedAvailability === 'unavailable' && !product.available);

      return matchesSearch && matchesVendor && matchesAvailability;
    })
    .sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Produtos</h2>
          <p className="text-sm text-muted-foreground">
            {filteredProducts.length} de {products.length} produtos
          </p>
        </div>
        
        <Button onClick={syncProducts} disabled={loading} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          {loading ? 'Sincronizando...' : 'Sincronizar'}
        </Button>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/40">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar produtos, marca ou tipo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-background/50"
              />
            </div>
            
            <div className="flex gap-2">
              <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                <SelectTrigger className="w-40 bg-background/50">
                  <SelectValue placeholder="Marca" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as marcas</SelectItem>
                  {getUniqueVendors().map((vendor) => (
                    <SelectItem key={vendor} value={vendor!}>
                      {vendor}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedAvailability} onValueChange={setSelectedAvailability}>
                <SelectTrigger className="w-36 bg-background/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="available">Disponível</SelectItem>
                  <SelectItem value="unavailable">Indisponível</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <ScrollArea className="h-[600px]">
            <Table>
              <TableHeader>
                <TableRow className="border-border/40">
                  <TableHead className="w-12">#</TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/20 transition-colors"
                    onClick={() => handleSort('title')}
                  >
                    <div className="flex items-center">
                      Produto
                      {getSortIcon('title')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/20 transition-colors"
                    onClick={() => handleSort('vendor')}
                  >
                    <div className="flex items-center">
                      Marca
                      {getSortIcon('vendor')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/20 transition-colors text-right"
                    onClick={() => handleSort('price')}
                  >
                    <div className="flex items-center justify-end">
                      Preço
                      {getSortIcon('price')}
                    </div>
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Variantes</TableHead>
                  <TableHead>Tags</TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/20 transition-colors"
                    onClick={() => handleSort('updated_at')}
                  >
                    <div className="flex items-center">
                      Atualizado
                      {getSortIcon('updated_at')}
                    </div>
                  </TableHead>
                  <TableHead className="w-20">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <Package className="h-8 w-8 mb-2 opacity-50" />
                        <p>Nenhum produto encontrado</p>
                        <p className="text-xs mt-1">
                          {products.length === 0 
                            ? 'Execute a sincronização para carregar produtos'
                            : 'Tente ajustar os filtros de busca'
                          }
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedProducts.map((product, index) => (
                    <TableRow 
                      key={product.id} 
                      className="border-border/40 hover:bg-muted/30 transition-colors"
                    >
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {startIndex + index + 1}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-start gap-3">
                          {Array.isArray(product.images) && product.images.length > 0 && (
                            <img
                              src={product.images[0]?.src || ''}
                              alt={product.title}
                              className="w-10 h-10 rounded object-cover border border-border/40"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          )}
                          <div>
                            <p className="font-medium text-sm leading-tight">{product.title}</p>
                            <p className="text-xs text-muted-foreground">
                              ID: {product.shopify_id}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {product.vendor || 'Sem marca'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="space-y-1">
                          <p className="font-medium">{formatPrice(product.price)}</p>
                          {product.compare_at_price && product.compare_at_price > product.price && (
                            <p className="text-xs text-muted-foreground line-through">
                              {formatPrice(product.compare_at_price)}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={product.available ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {product.available ? 'Disponível' : 'Indisponível'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {Array.isArray(product.variants) ? product.variants.length : 0}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-32">
                          {product.tags && Array.isArray(product.tags) && product.tags.length > 0 ? (
                            product.tags.slice(0, 2).map((tag, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                          {product.tags && product.tags.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{product.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs text-muted-foreground">
                          {new Date(product.updated_at).toLocaleDateString('pt-BR')}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => window.open(getShopifyProductUrl(product.shopify_id), '_blank')}
                          >
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
          
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border/40">
              <div className="text-sm text-muted-foreground">
                Página {currentPage} de {totalPages}
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum = i + 1;
                    if (totalPages > 5) {
                      if (currentPage > 3) {
                        pageNum = currentPage - 2 + i;
                        if (pageNum > totalPages) pageNum = totalPages - 4 + i;
                      }
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        className="w-8 h-8 p-0"
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};