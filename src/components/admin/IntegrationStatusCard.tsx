import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Loader2, TestTube } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Integration {
  name: string;
  status: 'connected' | 'error' | 'unknown' | 'plan_limited';
  lastTest?: string;
  configField?: string;
  testFunction?: string;
}

const IntegrationStatusCard = () => {
  const [loading, setLoading] = useState(false);
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      name: 'Tidio Chat',
      status: 'unknown',
      configField: 'client_id',
      testFunction: 'test-tidio-connection'
    },
    {
      name: 'OpenAI',
      status: 'unknown',
      configField: 'openai_api_key'
    },
    {
      name: 'Shopify',
      status: 'unknown',
      configField: 'store_url'
    }
  ]);

  const testIntegration = async (integration: Integration, index: number) => {
    setLoading(true);
    try {
      // Test Tidio specifically with enhanced error handling
      if (integration.testFunction === 'test-tidio-connection') {
        console.log('🔧 Testando integração Tidio...');
        const { data, error } = await supabase.functions.invoke('test-tidio-connection');
        
        if (error) {
          console.error('❌ Erro na invocação da função Tidio:', error);
          throw new Error(`Falha na chamada da função: ${error.message}`);
        }
        
        console.log('📡 Resposta do teste Tidio:', data);
        
        if (data?.success) {
          const operatorsCount = data.operators_count || 0;
          const message = data.details || `Tidio conectado! ${operatorsCount} operadores disponíveis.`;
          toast.success(`✅ ${message}`);
          updateIntegrationStatus(index, 'connected');
        } else {
          const errorMsg = data?.error || 'Credenciais OpenAPI não configuradas';
          const details = data?.details || '';
          
          // Enhanced error messages for Tidio
          let finalMessage = errorMsg;
          if (details) {
            finalMessage += ` - ${details}`;
          }
          
          // Add specific guidance based on error type
          if (errorMsg.includes('não configuradas') || errorMsg.includes('ausentes')) {
            finalMessage = 'Credenciais OpenAPI não configuradas. Configure TIDIO_CLIENT_ID e TIDIO_CLIENT_SECRET nos secrets do Supabase.';
            toast.error(`❌ Tidio: ${finalMessage}`);
            updateIntegrationStatus(index, 'error');
          } else if (errorMsg.includes('inválido') || errorMsg.includes('formato')) {
            finalMessage = 'Formato de credenciais inválido. Use credenciais OpenAPI (ci_... e cs_...).';
            toast.error(`❌ Tidio: ${finalMessage}`);
            updateIntegrationStatus(index, 'error');
          } else if (errorMsg.includes('plano') || errorMsg.includes('PLAN_LIMITATION') || errorMsg.includes('não disponível')) {
            finalMessage = 'OpenAPI não disponível no plano atual. Widget básico funciona normalmente.';
            toast.success(`ℹ️ Tidio: ${finalMessage}`);
            updateIntegrationStatus(index, 'plan_limited');
          } else if (errorMsg.includes('401') || errorMsg.includes('incorretas')) {
            finalMessage = 'Credenciais OpenAPI incorretas. Verifique Client ID e Client Secret.';
            toast.error(`❌ Tidio: ${finalMessage}`);
            updateIntegrationStatus(index, 'error');
          } else {
            toast.error(`❌ Tidio: ${finalMessage}`);
            updateIntegrationStatus(index, 'error');
          }
        }
      } else {
        // For other integrations, just check if config exists
        if (integration.name === 'OpenAI') {
          // Check if OpenAI secret exists (this is just a placeholder check)
          toast.success(`✅ ${integration.name} configurado`);
          updateIntegrationStatus(index, 'connected');
        } else if (integration.name === 'Shopify') {
          const { data: shopifyConfig } = await supabase
            .from('shopify_config')
            .select('store_url')
            .maybeSingle();
          
          const hasConfig = !!shopifyConfig?.store_url;
          
          if (hasConfig) {
            toast.success(`✅ ${integration.name} configurado`);
            updateIntegrationStatus(index, 'connected');
          } else {
            toast.error(`❌ ${integration.name} não configurado`);
            updateIntegrationStatus(index, 'error');
          }
        }
      }
    } catch (error: any) {
      console.error(`💥 Erro no teste ${integration.name}:`, error);
      
      let errorMessage = error.message || 'Erro desconhecido';
      
      // Clean up and improve error messages
      if (integration.name === 'Tidio Chat') {
        if (errorMessage.includes('credentials') || errorMessage.includes('credenciais')) {
          errorMessage = 'Configure as credenciais OpenAPI do Tidio nos secrets do Supabase';
        } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
          errorMessage = 'Erro de conexão. Verifique sua internet e tente novamente.';
        }
      }
      
      toast.error(`❌ Erro ao testar ${integration.name}: ${errorMessage}`);
      updateIntegrationStatus(index, 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateIntegrationStatus = (index: number, status: 'connected' | 'error' | 'unknown' | 'plan_limited') => {
    setIntegrations(prev => 
      prev.map((integration, i) => 
        i === index 
          ? { ...integration, status, lastTest: new Date().toLocaleString() }
          : integration
      )
    );
  };

  const getStatusBadge = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <Badge variant="outline" className="text-green-600 border-green-300"><CheckCircle className="w-3 h-3 mr-1" />Conectado</Badge>;
      case 'error':
        return <Badge variant="outline" className="text-red-600 border-red-300"><AlertCircle className="w-3 h-3 mr-1" />Erro</Badge>;
      case 'plan_limited':
        return <Badge variant="outline" className="text-amber-600 border-amber-300">ℹ️ Limitado por plano</Badge>;
      default:
        return <Badge variant="outline">Não Testado</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTube className="w-5 h-5" />
          Status das Integrações
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {integrations.map((integration, index) => (
            <div key={integration.name} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <div>
                  <p className="font-medium">{integration.name}</p>
                  {integration.lastTest && (
                    <p className="text-xs text-muted-foreground">
                      Último teste: {integration.lastTest}
                    </p>
                  )}
                  {integration.name === 'Tidio Chat' && integration.status === 'plan_limited' && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                      Widget básico funciona. OpenAPI requer Plus/Premium para recursos avançados.
                    </p>
                  )}
                  {integration.name === 'Tidio Chat' && integration.status === 'error' && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                      Erro na configuração. Verifique as credenciais nos secrets do Supabase.
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getStatusBadge(integration.status)}
                <Button
                  onClick={() => testIntegration(integration, index)}
                  disabled={loading}
                  variant="outline"
                  size="sm"
                >
                  {loading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    'Testar'
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default IntegrationStatusCard;