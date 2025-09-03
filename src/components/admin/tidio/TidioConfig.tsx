import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface TidioConfigProps {
  config: any;
  onConfigUpdate: () => void;
}

export function TidioConfig({ config, onConfigUpdate }: TidioConfigProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    project_name: config?.project_name || '',
    public_key: config?.public_key || '',
    webhook_url: config?.webhook_url || '',
    is_active: config?.is_active || false,
    sync_enabled: config?.sync_enabled || false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [credentialsConfigured, setCredentialsConfigured] = useState(false);

  useEffect(() => {
    if (config) {
      setFormData({
        project_name: config.project_name || '',
        public_key: config.public_key || '',
        webhook_url: config.webhook_url || generateWebhookUrl(),
        is_active: config.is_active || false,
        sync_enabled: config.sync_enabled || false,
      });
    }
    checkCredentialsStatus();
  }, [config]);

  const generateWebhookUrl = () => {
    const origin = window.location.origin;
    return `${origin}/api/tidio/webhook`;
  };

  const checkCredentialsStatus = async () => {
    try {
      // Test if credentials are configured by trying the connection
      const { data } = await supabase.functions.invoke('test-tidio-connection');
      setCredentialsConfigured(data?.success || false);
    } catch (error) {
      setCredentialsConfigured(false);
    }
  };

  const testTidioConnection = async () => {
    setIsTesting(true);
    try {
      console.log('🧪 Iniciando teste de conexão Tidio...');
      const { data, error } = await supabase.functions.invoke('test-tidio-connection');

      console.log('📡 Resposta da função:', { data, error });

      if (error) {
        console.error('❌ Erro na invocação da função:', error);
        throw new Error(`Erro na chamada da função: ${error.message}`);
      }

        if (data?.success) {
          setCredentialsConfigured(true);
          toast({
            title: "✅ Conexão estabelecida!",
            description: data.details || data.message || `Tidio conectado com sucesso!`,
          });
        } else {
          setCredentialsConfigured(false);
          const errorMsg = data?.error || 'Erro desconhecido na conexão';
          const details = data?.details || '';
          
          console.error('❌ Falha no teste Tidio:', data);
          
          // Detectar se é limitação de plano ou erro real
          const isPlanLimitation = errorMsg.includes('plano') || 
                                  errorMsg.includes('PLAN_LIMITATION') || 
                                  errorMsg.includes('não disponível') ||
                                  errorMsg.includes('Plus/Premium') ||
                                  data?.diagnostic?.plan_restriction;
          
          if (isPlanLimitation) {
            // Para limitação de plano, não é erro técnico
            toast({
              title: "ℹ️ Limitação de Plano",
              description: "OpenAPI do Tidio não disponível no plano atual. Widget básico ainda funciona normalmente.",
              variant: "default",
            });
            return; // Não lançar erro para limitação de plano
          } else {
            // Enhanced error message based on specific error types
            let finalMessage = errorMsg;
            if (details) {
              finalMessage += `\n\n${details}`;
            }
            
            if (data?.diagnostic) {
              console.log('🔍 Diagnóstico:', data.diagnostic);
            }
            
            throw new Error(finalMessage);
          }
        }
    } catch (error: any) {
      setCredentialsConfigured(false);
      console.error('💥 Erro completo ao testar conexão Tidio:', error);
      
      let errorMessage = error.message || 'Erro desconhecido ao conectar com Tidio';
      
      // Clean up and improve error messages
      if (errorMessage.includes('missing') || errorMessage.includes('não configuradas') || errorMessage.includes('ausentes')) {
        errorMessage = 'Credenciais OpenAPI não configuradas. Adicione TIDIO_CLIENT_ID e TIDIO_CLIENT_SECRET nos secrets do Supabase.';
      } else if (errorMessage.includes('invalid') || errorMessage.includes('inválido') || errorMessage.includes('formato')) {
        errorMessage = 'Formato de credenciais inválido. Certifique-se de usar credenciais OpenAPI (Client ID: ci_..., Client Secret: cs_...).';
      } else if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
        if (errorMessage.includes('plano') || errorMessage.includes('PLAN_LIMITATION') || errorMessage.includes('não disponível') || errorMessage.includes('OpenAPI não disponível')) {
          // Limitação de plano - não é erro técnico
          toast({
            title: "ℹ️ Limitação de Plano",
            description: "OpenAPI do Tidio não disponível no plano atual. Widget básico funciona normalmente.",
            variant: "default",
          });
          return;
        } else {
          errorMessage = 'Credenciais OpenAPI incorretas. Verifique se o Client ID e Client Secret estão corretos.';
        }
      } else if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
        errorMessage = 'Muitas tentativas. Aguarde alguns minutos antes de testar novamente.';
      }
      
      toast({
        title: "❌ Erro na conexão",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  const saveConfig = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('tidio_config')
        .upsert([{
          ...formData,
          updated_at: new Date().toISOString()
        }], { 
          onConflict: 'id'
        });

      if (error) throw error;

      toast({
        title: "Configuração salva",
        description: "As configurações do Tidio foram atualizadas com sucesso.",
      });

      onConfigUpdate();
    } catch (error: any) {
      console.error('Erro ao salvar configuração:', error);
      toast({
        title: "Erro ao salvar",
        description: error.message || 'Não foi possível salvar as configurações',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuração do Tidio</CardTitle>
        <CardDescription>
          Configure a integração com o Tidio para suporte ao cliente
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="project_name">Nome do Projeto</Label>
            <Input
              id="project_name"
              value={formData.project_name}
              onChange={(e) => setFormData({ ...formData, project_name: e.target.value })}
              placeholder="Meu Site"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="public_key">Chave Pública</Label>
            <Input
              id="public_key"
              value={formData.public_key}
              onChange={(e) => setFormData({ ...formData, public_key: e.target.value })}
              placeholder="Chave pública do Tidio para o widget"
            />
            <p className="text-xs text-muted-foreground">
              Apenas para exibir o widget no site (não é sensível)
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="webhook_url">URL do Webhook</Label>
          <Input
            id="webhook_url"
            value={formData.webhook_url}
            onChange={(e) => setFormData({ ...formData, webhook_url: e.target.value })}
            placeholder="https://seusite.com/api/tidio/webhook"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Widget Ativo</Label>
            <p className="text-sm text-muted-foreground">
              Ativar o widget do Tidio no site
            </p>
          </div>
          <Switch
            checked={formData.is_active}
            onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Sincronização Automática</Label>
            <p className="text-sm text-muted-foreground">
              Sincronizar dados automaticamente
            </p>
          </div>
          <Switch
            checked={formData.sync_enabled}
            onCheckedChange={(checked) => setFormData({ ...formData, sync_enabled: checked })}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant={formData.is_active ? "default" : "secondary"}>
            Widget: {formData.is_active ? "Ativo" : "Inativo"}
          </Badge>
          <Badge variant={formData.sync_enabled ? "default" : "secondary"}>
            Sync: {formData.sync_enabled ? "Ativo" : "Inativo"}
          </Badge>
          <Badge variant={credentialsConfigured ? "default" : "secondary"}>
            API: {credentialsConfigured ? "Configurada" : "Limitado por plano"}
          </Badge>
        </div>

        {!credentialsConfigured && (
          <Alert>
            <AlertDescription>
              <div className="space-y-3">
                <p className="font-medium">⚠️ Integração OpenAPI não disponível</p>
                <div className="text-sm space-y-3">
                  <div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-md">
                    <p className="font-medium text-amber-800 dark:text-amber-200 mb-2">
                      🔒 <strong>Limitação do Plano Tidio</strong>
                    </p>
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      A OpenAPI do Tidio está disponível apenas nos planos <strong>Plus e Premium</strong>.<br/>
                      Seu plano atual (Gratuito/Lyro) permite apenas o widget básico.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <p><strong>Funcionalidades por plano:</strong></p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="border border-green-200 bg-green-50 dark:bg-green-900/20 p-2 rounded">
                        <p className="font-medium text-green-800 dark:text-green-200">✅ Plano Atual (Gratuito/Lyro):</p>
                        <ul className="list-disc list-inside text-green-700 dark:text-green-300 mt-1">
                          <li>Widget do Tidio no site</li>
                          <li>Chat básico com visitantes</li>
                          <li>Funcionalidades limitadas</li>
                        </ul>
                      </div>
                      <div className="border border-blue-200 bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                        <p className="font-medium text-blue-800 dark:text-blue-200">🚀 Plano Plus/Premium:</p>
                        <ul className="list-disc list-inside text-blue-700 dark:text-blue-300 mt-1">
                          <li>Acesso completo à OpenAPI</li>
                          <li>Sincronização de conversas</li>
                          <li>Analytics avançados</li>
                          <li>Integrações personalizadas</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md">
                    <p className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                      💡 <strong>Para habilitar integração completa:</strong>
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-xs text-blue-700 dark:text-blue-300">
                      <li>Acesse: <strong>Tidio Dashboard → Billing → Upgrade Plan</strong></li>
                      <li>Escolha o plano <strong>Plus</strong> ou <strong>Premium</strong></li>
                      <li>Após upgrade: <strong>Developer → API Keys → Create OpenAPI key</strong></li>
                      <li>Configure os secrets no Supabase e teste a conexão</li>
                    </ol>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      <strong>Alternativa:</strong> Você pode continuar usando apenas o widget básico do Tidio 
                      configurando apenas a <strong>Chave Pública</strong> acima (sem necessidade de upgrade).
                    </p>
                  </div>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2">
          <Button onClick={saveConfig} disabled={isLoading}>
            {isLoading ? 'Salvando...' : 'Salvar Configuração'}
          </Button>
          
          <Button 
            variant="outline" 
            onClick={testTidioConnection}
            disabled={isTesting}
          >
            {isTesting ? 'Testando...' : 'Testar Conexão'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}