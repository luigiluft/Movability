import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RefreshCw, Database, ShoppingBag, Tags, CheckCircle, AlertCircle } from 'lucide-react';

interface SyncStats {
  totalProducts: number;
  totalCategories: number;
  lastSync: Date | null;
  productsInSeminovas: number;
  categoriesWithProducts: Array<{
    name: string;
    count: number;
    shopify_collection_id: string;
  }>;
}

export const SyncManagement = () => {
  const { toast } = useToast();
  const [syncStats, setSyncStats] = useState<SyncStats>({
    totalProducts: 0,
    totalCategories: 0,
    lastSync: null,
    productsInSeminovas: 0,
    categoriesWithProducts: []
  });
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncProgress, setSyncProgress] = useState(0);

  const loadSyncStats = async () => {
    try {
      setLoading(true);
      
      // Get products count
      const { count: productsCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      // Get collections count
      const { count: collectionsCount } = await supabase
        .from('collections')
        .select('*', { count: 'exact', head: true });

      // Get collections with product counts
      const { data: collectionsWithCounts } = await supabase
        .from('collections')
        .select(`
          name,
          shopify_collection_id,
          product_collections!inner(
            product_id
          )
        `);

      // Group and count products per collection
      const collectionStats = collectionsWithCounts?.reduce((acc: any[], collection: any) => {
        const existing = acc.find(c => c.name === collection.name);
        if (existing) {
          existing.count++;
        } else {
          acc.push({
            name: collection.name,
            shopify_collection_id: collection.shopify_collection_id,
            count: 1
          });
        }
        return acc;
      }, []) || [];

      // Get Seminovas specific count
      const { count: seminovasCount } = await supabase
        .from('product_collections')
        .select('*', { count: 'exact', head: true })
        .eq('collections.name', 'SEMINOVAS');

      setSyncStats({
        totalProducts: productsCount || 0,
        totalCategories: collectionsCount || 0,
        lastSync: null, // We'll implement this later
        productsInSeminovas: seminovasCount || 0,
        categoriesWithProducts: collectionStats
      });

    } catch (error) {
      console.error('Error loading sync stats:', error);
      toast({
        title: 'Erro ao carregar estatísticas',
        description: 'Não foi possível carregar os dados de sincronização',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const performFullSync = async () => {
    setSyncing(true);
    setSyncProgress(0);
    
    try {
      toast({
        title: 'Iniciando sincronização completa',
        description: 'Sincronizando produtos e coleções do Shopify...'
      });

      setSyncProgress(25);

      const { data, error } = await supabase.functions.invoke('sync-shopify-products', {
        body: { fullSync: true }
      });

      setSyncProgress(75);

      if (error) {
        console.error('Sync error:', error);
        throw error;
      }

      setSyncProgress(100);

      if (data?.success) {
        toast({
          title: 'Sincronização completa! ✅',
          description: `${data.validProducts || 0} produtos e ${data.collectionsCount || 0} coleções sincronizados`
        });
        
        // Dispatch events to update other components
        window.dispatchEvent(new CustomEvent('categoriesUpdated'));
        window.dispatchEvent(new CustomEvent('productsUpdated'));
        
        // Reload stats
        setTimeout(() => loadSyncStats(), 2000);
        
      } else {
        throw new Error(data?.error || 'Falha na sincronização');
      }
      
    } catch (error) {
      console.error('Full sync failed:', error);
      toast({
        title: 'Erro na sincronização',
        description: error instanceof Error ? error.message : 'Falha na sincronização',
        variant: 'destructive'
      });
    } finally {
      setSyncing(false);
      setSyncProgress(0);
    }
  };

  const syncSpecificCollection = async (collectionName: string) => {
    setSyncing(true);
    
    try {
      toast({
        title: `Sincronizando ${collectionName}`,
        description: 'Atualizando produtos desta coleção...'
      });

      const { data, error } = await supabase.functions.invoke('sync-shopify-products', {
        body: { 
          specificCollection: collectionName,
          fullSync: false 
        }
      });

      if (error) throw error;

      if (data?.success) {
        toast({
          title: `${collectionName} sincronizada! ✅`,
          description: `${data.validProducts || 0} produtos atualizados`
        });
        
        // Reload stats
        setTimeout(() => loadSyncStats(), 1000);
      } else {
        throw new Error(data?.error || 'Falha na sincronização');
      }
      
    } catch (error) {
      console.error('Collection sync failed:', error);
      toast({
        title: 'Erro na sincronização',
        description: error instanceof Error ? error.message : 'Falha na sincronização',
        variant: 'destructive'
      });
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    loadSyncStats();
    
    // Listen for sync events
    const handleSyncUpdate = () => loadSyncStats();
    window.addEventListener('categoriesUpdated', handleSyncUpdate);
    window.addEventListener('productsUpdated', handleSyncUpdate);
    
    return () => {
      window.removeEventListener('categoriesUpdated', handleSyncUpdate);
      window.removeEventListener('productsUpdated', handleSyncUpdate);
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-8 bg-muted rounded w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sync Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Controle de Sincronização
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={performFullSync}
              disabled={syncing}
              size="lg"
              className="flex items-center gap-2"
            >
              {syncing ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              {syncing ? 'Sincronizando...' : 'Sincronização Completa'}
            </Button>
            
            <div className="text-sm text-muted-foreground">
              {syncStats.lastSync ? (
                `Última sincronização: ${syncStats.lastSync.toLocaleString('pt-BR')}`
              ) : (
                'Nenhuma sincronização registrada'
              )}
            </div>
          </div>
          
          {syncing && syncProgress > 0 && (
            <div className="space-y-2">
              <Progress value={syncProgress} className="w-full" />
              <p className="text-sm text-muted-foreground">
                Progresso: {syncProgress}%
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <ShoppingBag className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{syncStats.totalProducts}</p>
                <p className="text-sm text-muted-foreground">Produtos Totais</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-secondary/10 rounded-lg">
                <Tags className="h-6 w-6 text-secondary-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{syncStats.totalCategories}</p>
                <p className="text-sm text-muted-foreground">Categorias</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{syncStats.productsInSeminovas}</p>
                <p className="text-sm text-muted-foreground">Produtos Seminovas</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Categories with Product Counts */}
      <Card>
        <CardHeader>
          <CardTitle>Produtos por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          {syncStats.categoriesWithProducts.length > 0 ? (
            <div className="space-y-3">
              {syncStats.categoriesWithProducts.map((category, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">
                      {category.name}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {category.count} produtos
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {category.name === 'SEMINOVAS' && (
                      <Badge variant="secondary" className="text-xs">
                        Destacada no site
                      </Badge>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => syncSpecificCollection(category.name)}
                      disabled={syncing}
                    >
                      {syncing ? (
                        <RefreshCw className="h-3 w-3 animate-spin" />
                      ) : (
                        'Sincronizar'
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Nenhuma categoria encontrada. Execute uma sincronização completa.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};