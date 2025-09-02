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
      const { data, error } = await supabase.functions.invoke('test-tidio-connection');

      if (error) throw error;

      if (data?.success) {
        setCredentialsConfigured(true);
        toast({
          title: "Conexão bem-sucedida",
          description: `Conexão com Tidio estabelecida. ${data.operators_count || 0} operadores encontrados.`,
        });
      } else {
        setCredentialsConfigured(false);
        throw new Error(data?.error || 'Erro desconhecido na conexão');
      }
    } catch (error: any) {
      setCredentialsConfigured(false);
      console.error('Erro ao testar conexão Tidio:', error);
      toast({
        title: "Erro na conexão",
        description: error.message || 'Não foi possível conectar com a API do Tidio. Verifique se as credenciais estão configuradas nos secrets do Supabase.',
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
          <Badge variant={credentialsConfigured ? "default" : "destructive"}>
            API: {credentialsConfigured ? "Configurada" : "Não configurada"}
          </Badge>
        </div>

        {!credentialsConfigured && (
          <Alert>
            <AlertDescription>
              <div className="space-y-2">
                <p>As credenciais da API do Tidio não estão configuradas.</p>
                <p className="text-sm">
                  <strong>Para configurar:</strong><br />
                  1. Acesse o painel do Supabase → Settings → Edge Functions<br />
                  2. Adicione os secrets: <code>TIDIO_CLIENT_ID</code> e <code>TIDIO_CLIENT_SECRET</code><br />
                  3. Use suas credenciais da API do Tidio (Client ID começa com "ci_", Client Secret com "cs_")
                </p>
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