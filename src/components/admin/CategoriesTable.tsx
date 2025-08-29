import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  ExternalLink, 
  Tag, 
  TrendingUp,
  TrendingDown,
  Package
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
  shopify_collection_id: string;
  sort_order: number;
  product_count?: number;
}

interface CategoriesTableProps {
  shopifyConfig: any;
}

export const CategoriesTable = ({ shopifyConfig }: CategoriesTableProps) => {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState<keyof Category>('sort_order');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    const handleCategoriesUpdated = () => {
      loadCategories();
    };

    window.addEventListener('categoriesUpdated', handleCategoriesUpdated);
    return () => {
      window.removeEventListener('categoriesUpdated', handleCategoriesUpdated);
    };
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const { data: collectionsData } = await supabase
        .from('collections')
        .select(`
          *,
          product_collections(count)
        `)
        .not('shopify_collection_id', 'is', null)
        .order('sort_order', { ascending: true });

      setCategories(collectionsData?.map(cat => ({
        ...cat,
        product_count: Array.isArray(cat.product_collections) ? cat.product_collections.length : 0
      })) || []);
    } catch (error) {
      toast({
        title: 'Erro ao carregar categorias',
        description: 'Não foi possível carregar a lista de categorias.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getShopifyCollectionUrl = (collectionId: string) => {
    if (!shopifyConfig?.store_url) return '#';
    return `https://${shopifyConfig.store_url}/admin/collections/${collectionId}`;
  };

  const handleSort = (field: keyof Category) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field: keyof Category) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? 
      <TrendingUp className="h-3 w-3 ml-1" /> : 
      <TrendingDown className="h-3 w-3 ml-1" />;
  };

  const sortedCategories = [...categories].sort((a, b) => {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Categorias</h2>
          <p className="text-sm text-muted-foreground">
            {categories.length} categorias sincronizadas
          </p>
        </div>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/40">
        <CardContent className="p-0">
          <ScrollArea className="h-[600px]">
            <Table>
              <TableHeader>
                <TableRow className="border-border/40">
                  <TableHead className="w-12">#</TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/20 transition-colors"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center">
                      Nome da Categoria
                      {getSortIcon('name')}
                    </div>
                  </TableHead>
                  <TableHead>Shopify Collection ID</TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/20 transition-colors text-center"
                    onClick={() => handleSort('product_count')}
                  >
                    <div className="flex items-center justify-center">
                      Produtos
                      {getSortIcon('product_count')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/20 transition-colors text-center"
                    onClick={() => handleSort('sort_order')}
                  >
                    <div className="flex items-center justify-center">
                      Ordem
                      {getSortIcon('sort_order')}
                    </div>
                  </TableHead>
                  <TableHead className="w-20">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <Tag className="h-8 w-8 mb-2 opacity-50" />
                        <p>Nenhuma categoria encontrada</p>
                        <p className="text-xs mt-1">
                          Execute a sincronização para carregar categorias
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedCategories.map((category, index) => (
                    <TableRow 
                      key={category.id} 
                      className="border-border/40 hover:bg-muted/30 transition-colors"
                    >
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {index + 1}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{category.name}</p>
                            <p className="text-xs text-muted-foreground">
                              ID: {category.id}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted/50 px-2 py-1 rounded">
                          {category.shopify_collection_id}
                        </code>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="gap-1">
                          <Package className="h-3 w-3" />
                          {category.product_count || 0}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="font-mono">
                          {category.sort_order || 0}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => window.open(getShopifyCollectionUrl(category.shopify_collection_id), '_blank')}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};