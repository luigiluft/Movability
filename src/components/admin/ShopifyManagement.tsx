import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Loader2, 
  Settings,
  RefreshCw,
  Store,
  BarChart3,
  ChevronDown,
  ShoppingBag,
  Package
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { createShopifyClient } from '@/lib/shopify';

interface ShopifyConfig {
  store_url: string;
  storefront_access_token: string;
  store_name: string;
  currency: string;
  domain: string;
  logo_url: string;
  primary_color: string;
  secondary_color: string;
}

interface SyncStats {
  totalProducts: number;
  totalCategories: number;
  lastSync?: Date;
  productsByCategory: { [key: string]: number };
  seminovasCount: number;
}

interface ShopifyManagementProps {
  config: ShopifyConfig;
  onConfigChange: (config: ShopifyConfig) => void;
  onSave: () => void;
  loading: boolean;
  lastSaved?: Date;
}

export const ShopifyManagement: React.FC<ShopifyManagementProps> = ({
  config,
  onConfigChange,
  onSave,
  loading,
  lastSaved
}) => {
  const { toast } = useToast();
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [shopInfo, setShopInfo] = useState<any>(null);
  const [syncStats, setSyncStats] = useState<SyncStats>({
    totalProducts: 0,
    totalCategories: 0,
    productsByCategory: {},
    seminovasCount: 0
  });
  const [syncing, setSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [showCredentials, setShowCredentials] = useState(false);
  const [testing, setTesting] = useState(false);

  // Memoize functions to prevent infinite re-renders
  const memoizedLoadSyncStats = useCallback(async () => {
    try {
      // Get total products
      const { count: totalProducts } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      // Get total collections
      const { count: totalCategories } = await supabase
        .from('collections')
        .select('*', { count: 'exact', head: true });

      // Get products by collection
      const { data: categoriesData } = await supabase
        .from('collections')
        .select('name, id');

      const productsByCategory: { [key: string]: number } = {};
      if (categoriesData) {
        for (const category of categoriesData) {
          // Get count of products for each collection
          const { count } = await supabase
            .from('product_collections')
            .select('*', { count: 'exact', head: true })
            .eq('collection_id', category.id);
          productsByCategory[category.name] = count || 0;
        }
      }

      // Get seminovas count
      const { count: seminovasCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .ilike('tags', '%seminova%');

      setSyncStats({
        totalProducts: totalProducts || 0,
        totalCategories: totalCategories || 0,
        productsByCategory,
        seminovasCount: seminovasCount || 0
      });
    } catch (error) {
      console.error('Error loading sync stats:', error);
    }
  }, []);

  const memoizedTestConnection = useCallback(async () => {
    if (!config?.store_url || !config?.storefront_access_token) {
      setConnectionStatus('error');
      return;
    }

    setTesting(true);
    setConnectionStatus('testing');
    
    try {
      const apiUrl = `https://${config.store_url}/api/2023-10/graphql.json`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': config.storefront_access_token,
        },
        body: JSON.stringify({
          query: `
            query {
              shop {
                name
                description
                primaryDomain { host }
                paymentSettings {
                  enabledPresentmentCurrencies
                }
              }
            }
          `
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      if (data.errors) {
        throw new Error(data.errors[0]?.message || 'GraphQL error');
      }

      setShopInfo(data.data.shop);
      setConnectionStatus('success');
      
      toast({
        title: 'Conexão bem-sucedida!',
        description: `Conectado à ${data.data.shop.name}`,
      });

    } catch (error) {
      console.error('Connection test failed:', error);
      setConnectionStatus('error');
      
      toast({
        title: 'Erro na conexão',
        description: 'Verifique as credenciais do Shopify',
        variant: 'destructive',
      });
    } finally {
      setTesting(false);
    }
  }, [config?.store_url, config?.storefront_access_token, toast]);

  // Separate effects to prevent infinite loops
  useEffect(() => {
    memoizedLoadSyncStats();
  }, []); // Only run once on mount

  useEffect(() => {
    if (config?.store_url && config?.storefront_access_token) {
      memoizedTestConnection();
    }
  }, [config?.store_url, config?.storefront_access_token, memoizedTestConnection]);

  // Function moved to memoized version above

  // Function moved to memoized version above

  const performFullSync = async () => {
    setSyncing(true);
    setSyncProgress(0);
    
    try {
      toast({
        title: 'Iniciando sincronização',
        description: 'Sincronizando produtos e coleções...',
      });

      const { data, error } = await supabase.functions.invoke('sync-shopify-products');
      
      if (error) {
        throw error;
      }

      if (data?.success) {
        setSyncProgress(100);
        toast({
          title: 'Sincronização completa!',
          description: `${data.validProducts} produtos e ${data.collectionsCount} coleções sincronizados`,
        });
        
        // Reload stats
        setTimeout(() => {
          memoizedLoadSyncStats();
          memoizedTestConnection();
        }, 1000);
      } else {
        throw new Error(data?.error || 'Erro na sincronização');
      }
    } catch (error) {
      console.error('Sync failed:', error);
      toast({
        title: 'Erro na sincronização',
        description: error.message || 'Falha ao sincronizar dados',
        variant: 'destructive',
      });
    } finally {
      setSyncing(false);
      setSyncProgress(0);
    }
  };

  const syncSpecificCollection = async (collection: string) => {
    try {
      toast({
        title: 'Sincronizando coleção',
        description: `Sincronizando ${collection}...`,
      });

      const { data, error } = await supabase.functions.invoke('sync-shopify-products', {
        body: { collection }
      });
      
      if (error) {
        throw error;
      }

      toast({
        title: 'Coleção sincronizada!',
        description: `${collection} foi sincronizada com sucesso`,
      });
      
      memoizedLoadSyncStats();
    } catch (error) {
      console.error('Collection sync failed:', error);
      toast({
        title: 'Erro na sincronização',
        description: 'Falha ao sincronizar coleção',
        variant: 'destructive',
      });
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'testing':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-primary" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusVariant = () => {
    switch (connectionStatus) {
      case 'success': return 'default' as const;
      case 'error': return 'destructive' as const;
      case 'testing': return 'secondary' as const;
      default: return 'outline' as const;
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'testing': return 'Testando...';
      case 'success': return 'Conectado';
      case 'error': return 'Erro na conexão';
      default: return 'Não testado';
    }
  };

  // Don't show credentials if already connected (unless explicitly opened)
  const shouldShowCredentials = connectionStatus !== 'success' || showCredentials;

  return (
    <div className="space-y-6">
      {/* Status & Configuration Section */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/40">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Store className="h-5 w-5" />
              Status e Configuração
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={getStatusVariant()}>
                {getStatusIcon()}
                {getStatusText()}
              </Badge>
              {connectionStatus === 'success' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCredentials(!showCredentials)}
                >
                  <Settings className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {connectionStatus === 'success' && shopInfo && !showCredentials && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-primary/5 rounded-lg">
              <div>
                <div className="text-sm font-medium">Loja</div>
                <div className="text-xs text-muted-foreground">{shopInfo.name}</div>
              </div>
              <div>
                <div className="text-sm font-medium">Domínio</div>
                <div className="text-xs text-muted-foreground">{shopInfo.primaryDomain?.host}</div>
              </div>
              <div>
                <div className="text-sm font-medium">Moeda</div>
                <div className="text-xs text-muted-foreground">{shopInfo.paymentSettings?.enabledPresentmentCurrencies?.[0] || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm font-medium">Status</div>
                <div className="text-xs text-primary">✓ Operacional</div>
              </div>
            </div>
          )}

          <Collapsible open={shouldShowCredentials} onOpenChange={setShowCredentials}>
            <CollapsibleTrigger asChild>
              {connectionStatus === 'success' && (
                <Button variant="outline" size="sm" className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Configurar Credenciais
                  <ChevronDown className="h-4 w-4 ml-auto" />
                </Button>
              )}
            </CollapsibleTrigger>
            
            <CollapsibleContent className="space-y-4 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="store_url">URL da Loja</Label>
                  <Input
                    id="store_url"
                    value={config.store_url}
                    onChange={(e) => onConfigChange({ ...config, store_url: e.target.value })}
                    placeholder="minha-loja.myshopify.com"
                  />
                </div>
                <div>
                  <Label htmlFor="storefront_access_token">Storefront Access Token</Label>
                  <Input
                    id="storefront_access_token"
                    type="password"
                    value={config.storefront_access_token}
                    onChange={(e) => onConfigChange({ ...config, storefront_access_token: e.target.value })}
                    placeholder="shpat_..."
                  />
                </div>
                <div>
                  <Label htmlFor="store_name">Nome da Loja</Label>
                  <Input
                    id="store_name"
                    value={config.store_name}
                    onChange={(e) => onConfigChange({ ...config, store_name: e.target.value })}
                    placeholder="Minha Loja de Bicicletas"
                  />
                </div>
                <div>
                  <Label htmlFor="currency">Moeda</Label>
                  <Input
                    id="currency"
                    value={config.currency}
                    onChange={(e) => onConfigChange({ ...config, currency: e.target.value })}
                    placeholder="BRL"
                  />
                </div>
              </div>
              
              <div className="flex items-center gap-2 pt-2">
                <Button onClick={onSave} disabled={loading} size="sm">
                  {loading ? 'Salvando...' : 'Salvar Configurações'}
                </Button>
                <Button variant="outline" size="sm" onClick={memoizedTestConnection} disabled={testing}>
                  {testing ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Testar Conexão'}
                </Button>
              </div>
              
              {lastSaved && (
                <p className="text-xs text-muted-foreground">
                  Última atualização: {lastSaved.toLocaleString('pt-BR')}
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>

      {/* Sync Controls Section */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Sincronização de Dados
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {syncing && (
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                Sincronizando produtos e coleções...
              </div>
              <Progress value={syncProgress} className="h-2" />
            </div>
          )}

          <div className="flex items-center gap-2">
            <Button 
              onClick={performFullSync} 
              disabled={syncing || connectionStatus !== 'success'}
              className="flex-1"
            >
              {syncing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  Sincronizando...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Sincronização Completa
                </>
              )}
            </Button>
            
            {syncStats.lastSync && (
              <div className="text-xs text-muted-foreground">
                Última: {syncStats.lastSync.toLocaleString('pt-BR')}
              </div>
            )}
          </div>

          {connectionStatus !== 'success' && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-md">
              <p className="text-sm text-amber-800">
                Configure e teste a conexão antes de sincronizar dados.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Dashboard Section */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Dashboard de Dados
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-primary/5 rounded-lg text-center">
              <Package className="h-6 w-6 mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold">{syncStats.totalProducts}</div>
              <div className="text-xs text-muted-foreground">Produtos Totais</div>
            </div>
            
            <div className="p-4 bg-secondary/5 rounded-lg text-center">
              <ShoppingBag className="h-6 w-6 mx-auto mb-2 text-secondary" />
              <div className="text-2xl font-bold">{syncStats.totalCategories}</div>
              <div className="text-xs text-muted-foreground">Categorias</div>
            </div>
            
            <div className="p-4 bg-accent/5 rounded-lg text-center">
              <Store className="h-6 w-6 mx-auto mb-2 text-accent" />
              <div className="text-2xl font-bold">{syncStats.seminovasCount}</div>
              <div className="text-xs text-muted-foreground">Seminovas</div>
            </div>
          </div>

          {Object.keys(syncStats.productsByCategory).length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Produtos por Categoria</h4>
              <div className="space-y-2">
                {Object.entries(syncStats.productsByCategory).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between p-2 bg-muted/20 rounded">
                    <span className="text-sm">{category}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{count}</Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => syncSpecificCollection(category)}
                        disabled={syncing || connectionStatus !== 'success'}
                      >
                        <RefreshCw className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};