import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';

interface ShopifyConfig {
  store_url: string;
  storefront_access_token: string;
}

interface ConnectionStatus {
  status: 'connected' | 'error' | 'testing' | 'unknown';
  message: string;
  lastTested?: Date;
  productCount?: number;
}

export const ShopifyStatus = ({ config }: { config: ShopifyConfig }) => {
  const { toast } = useToast();
  const [status, setStatus] = useState<ConnectionStatus>({
    status: 'unknown',
    message: 'Status não verificado'
  });
  const [syncing, setSyncing] = useState(false);
  const [testing, setTesting] = useState(false);

  const testConnection = async () => {
    console.log('🔍 Iniciando teste de conexão Shopify...', {
      store_url: config.store_url,
      has_token: !!config.storefront_access_token,
      timestamp: new Date().toISOString()
    });

    if (!config.store_url || !config.storefront_access_token) {
      console.warn('⚠️ Configuração incompleta:', {
        store_url: !!config.store_url,
        storefront_access_token: !!config.storefront_access_token
      });
      
      setStatus({
        status: 'error',
        message: 'Configuração incompleta',
        lastTested: new Date()
      });
      return;
    }

    setTesting(true);
    setStatus({
      status: 'testing',
      message: 'Testando conexão...',
      lastTested: new Date()
    });

    try {
      const apiUrl = `https://${config.store_url}/api/2023-10/graphql.json`;
      console.log('📡 Fazendo requisição para:', apiUrl);

      // Test Shopify connection by trying to fetch shop info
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
                primaryDomain {
                  host
                }
              }
              products(first: 1) {
                edges {
                  node {
                    id
                  }
                }
              }
            }
          `
        })
      });

      console.log('📡 Resposta HTTP:', response.status, response.statusText);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📦 Dados recebidos do Shopify:', data);
      
      if (data.errors) {
        console.error('❌ Erros GraphQL:', data.errors);
        throw new Error(data.errors[0]?.message || 'GraphQL error');
      }

      // Get product count from database
      console.log('🔍 Verificando produtos no banco de dados...');
      const { count: productCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      console.log('📊 Produtos no banco:', productCount);

      const shopName = data.data.shop.name;
      console.log('✅ Conexão bem-sucedida com:', shopName);

      setStatus({
        status: 'connected',
        message: `Conectado à ${shopName}`,
        lastTested: new Date(),
        productCount: productCount || 0
      });

      toast({
        title: 'Conexão bem-sucedida!',
        description: `Conectado à loja ${shopName}`,
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('❌ Erro na conexão:', errorMessage, error);
      
      // Provide more specific error messages
      let userFriendlyMessage = errorMessage;
      if (errorMessage.includes('401')) {
        userFriendlyMessage = 'Token de acesso inválido';
      } else if (errorMessage.includes('404')) {
        userFriendlyMessage = 'Loja não encontrada - verifique a URL';
      } else if (errorMessage.includes('Failed to fetch')) {
        userFriendlyMessage = 'Erro de rede - verifique sua conexão';
      }
      
      setStatus({
        status: 'error',
        message: `Erro: ${userFriendlyMessage}`,
        lastTested: new Date()
      });

      toast({
        title: 'Erro na conexão',
        description: userFriendlyMessage,
        variant: 'destructive',
      });
    } finally {
      setTesting(false);
    }
  };

  const syncProducts = async () => {
    if (status.status !== 'connected') {
      console.warn('⚠️ Tentativa de sincronização sem conexão válida');
      toast({
        title: 'Erro',
        description: 'Teste a conexão primeiro antes de sincronizar',
        variant: 'destructive',
      });
      return;
    }

    console.log('🔄 Iniciando sincronização de produtos...', {
      store: config.store_url,
      timestamp: new Date().toISOString()
    });

    setSyncing(true);
    try {
      console.log('📡 Chamando função Supabase sync-shopify-products...');
      
      const { data, error } = await supabase.functions.invoke('sync-shopify-products');
      
      if (error) {
        console.error('❌ Erro na função Supabase:', error);
        throw error;
      }

      console.log('📦 Resposta da sincronização:', data);

      if (data?.success) {
        const message = data.invalidProducts > 0 
          ? `${data.validProducts} produtos sincronizados, ${data.invalidProducts} com problemas`
          : `${data.validProducts} produtos sincronizados com sucesso`;
        
        console.log('✅ Sincronização bem-sucedida:', {
          validProducts: data.validProducts,
          invalidProducts: data.invalidProducts,
          totalProcessed: data.validProducts + (data.invalidProducts || 0)
        });

        toast({
          title: 'Sincronização concluída!',
          description: message,
        });
        
        // Show detailed info about invalid products if any
        if (data.invalidProducts > 0 && data.invalidProductDetails) {
          console.warn('🚨 Produtos com problemas encontrados:', data.invalidProductDetails);
          
          // Group errors by type for better readability
          const errorsByType = data.invalidProductDetails.reduce((acc: any, product: any) => {
            const errorType = product.error || 'Unknown';
            if (!acc[errorType]) acc[errorType] = [];
            acc[errorType].push(product);
            return acc;
          }, {});

          console.table(errorsByType);

          toast({
            title: 'Atenção',
            description: `${data.invalidProducts} produtos não puderam ser sincronizados. Verifique o console para detalhes.`,
            variant: 'destructive',
          });
        }
        
        // Re-test connection after sync to update product count
        console.log('🔄 Atualizando contagem de produtos...');
        setTimeout(() => {
          testConnection();
        }, 1000);
      } else {
        const errorMsg = data?.message || data?.error || 'Erro desconhecido na sincronização';
        console.error('❌ Sincronização falhou:', errorMsg);
        
        toast({
          title: 'Erro na sincronização',
          description: errorMsg,
          variant: 'destructive',
        });
        
        // Show details about invalid products
        if (data?.invalidProductDetails) {
          console.error('📋 Detalhes dos produtos inválidos:', data.invalidProductDetails);
        }
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('💥 Erro fatal na sincronização:', errorMsg, error);
      
      toast({
        title: 'Erro na sincronização',
        description: errorMsg,
        variant: 'destructive',
      });
    } finally {
      console.log('🏁 Sincronização finalizada');
      setSyncing(false);
    }
  };

  useEffect(() => {
    // Auto-test connection when config changes
    if (config.store_url && config.storefront_access_token) {
      testConnection();
    }
  }, [config.store_url, config.storefront_access_token]);

  const getStatusIcon = () => {
    switch (status.status) {
      case 'connected': return <CheckCircle className="h-5 w-5 text-primary" />;
      case 'error': return <XCircle className="h-5 w-5 text-destructive" />;
      case 'testing': return <RefreshCw className="h-5 w-5 text-muted-foreground animate-spin" />;
      default: return <Clock className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusVariant = () => {
    switch (status.status) {
      case 'connected': return 'default';
      case 'error': return 'destructive';
      case 'testing': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          Status da Conexão Shopify
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant={getStatusVariant()}>
              {status.status === 'testing' ? 'Testando...' : status.message}
            </Badge>
            {status.lastTested && (
              <p className="text-xs text-muted-foreground mt-1">
                Último teste: {status.lastTested.toLocaleString()}
              </p>
            )}
            {status.productCount !== undefined && (
              <p className="text-xs text-muted-foreground">
                Produtos no banco: {status.productCount}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={testConnection}
              disabled={testing}
            >
              {testing ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Testar Conexão'}
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={syncProducts}
              disabled={testing || syncing || status.status !== 'connected'}
            >
              {syncing ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Sincronizar'}
            </Button>
          </div>
        </div>
        
        {status.status === 'error' && (
          <div className="bg-destructive/10 border border-destructive/20 rounded p-3">
            <h4 className="font-medium text-destructive text-sm">Problemas Comuns:</h4>
            <ul className="text-xs text-muted-foreground mt-2 space-y-1">
              <li>• Verifique se a URL da loja está correta (sem https://)</li>
              <li>• Confirme se o Storefront Access Token está válido</li>
              <li>• Certifique-se de que o token tem permissões de leitura</li>
              <li>• Verifique se a loja não está em modo de manutenção</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};