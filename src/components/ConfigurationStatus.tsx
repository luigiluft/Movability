import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, AlertTriangle, Clock, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { createShopifyClient } from '@/lib/shopify';

interface ConfigurationStatusProps {
  config: any;
  onTestComplete?: (success: boolean) => void;
}

export const ConfigurationStatus: React.FC<ConfigurationStatusProps> = ({ 
  config, 
  onTestComplete 
}) => {
  const { toast } = useToast();
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [lastTested, setLastTested] = useState<Date | null>(null);
  const [shopInfo, setShopInfo] = useState<any>(null);
  const [productCount, setProductCount] = useState<number>(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (config?.store_url && config?.storefront_access_token) {
      autoTest();
    }
  }, [config]);

  const autoTest = async () => {
    if (status === 'testing') return;
    
    console.log('🔄 Executando teste automático da configuração...');
    await testConfiguration();
  };

  const testConfiguration = async () => {
    setStatus('testing');
    setProgress(0);
    
    try {
      // Step 1: Validate configuration
      setProgress(20);
      console.log('🔍 Validando configuração...');
      
      if (!config?.store_url || !config?.storefront_access_token) {
        throw new Error('Configuração incompleta');
      }

      // Step 2: Test Shopify connection
      setProgress(50);
      console.log('🔗 Testando conexão com Shopify...');
      
      const client = createShopifyClient({
        domain: config.store_url,
        storefrontAccessToken: config.storefront_access_token,
      });

      // Step 3: Fetch shop info
      setProgress(70);
      console.log('🏪 Buscando informações da loja...');
      const shop = await client.shop.fetchInfo();
      setShopInfo(shop);

      // Step 4: Count products in database
      setProgress(90);
      console.log('📊 Contando produtos no banco de dados...');
      const { count } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });
      
      setProductCount(count || 0);

      // Step 5: Complete
      setProgress(100);
      setStatus('success');
      setLastTested(new Date());
      
      console.log('✅ Teste de configuração concluído com sucesso');
      
      toast({
        title: 'Configuração Validada!',
        description: `Conectado à ${shop.name} com ${count || 0} produtos sincronizados.`,
      });

      onTestComplete?.(true);
      
    } catch (error) {
      console.error('❌ Erro no teste de configuração:', error);
      setStatus('error');
      setProgress(0);
      
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      toast({
        title: 'Erro na Configuração',
        description: errorMessage,
        variant: 'destructive',
      });

      onTestComplete?.(false);
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'testing':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-4 w-4" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusVariant = () => {
    switch (status) {
      case 'success':
        return 'default' as const;
      case 'error':
        return 'destructive' as const;
      case 'testing':
        return 'secondary' as const;
      default:
        return 'outline' as const;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'testing':
        return 'Testando...';
      case 'success':
        return 'Configuração Válida';
      case 'error':
        return 'Problemas Detectados';
      default:
        return 'Aguardando Teste';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {getStatusIcon()}
            Status da Configuração
          </CardTitle>
          <Badge variant={getStatusVariant()}>
            {getStatusText()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {status === 'testing' && (
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">
              Validando configuração...
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {status === 'success' && shopInfo && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Loja:</span>
                <div className="text-muted-foreground">{shopInfo.name}</div>
              </div>
              <div>
                <span className="font-medium">Produtos:</span>
                <div className="text-muted-foreground">{productCount} sincronizados</div>
              </div>
              <div>
                <span className="font-medium">Moeda:</span>
                <div className="text-muted-foreground">{shopInfo.currencyCode}</div>
              </div>
              <div>
                <span className="font-medium">Último teste:</span>
                <div className="text-muted-foreground">
                  {lastTested?.toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
            <p className="text-sm text-destructive">
              Verifique se a URL da loja e o token estão corretos.
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={testConfiguration}
            disabled={status === 'testing'}
          >
            {status === 'testing' ? 'Testando...' : 'Testar Agora'}
          </Button>
          
          {status === 'success' && (
            <Badge variant="outline" className="text-xs">
              ✅ Pronto para usar
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};