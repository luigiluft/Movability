import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Settings, TestTube, AlertCircle, CheckCircle, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface TidioConfigProps {
  config: any;
  onConfigUpdate: () => void;
}

export function TidioConfig({ config, onConfigUpdate }: TidioConfigProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [formData, setFormData] = useState({
    api_token: '',
    webhook_url: '',
    public_key: 'fbyoqt8annmcw34tpump85ajwlw8q9yz',
    project_name: 'Loja de Bicicletas',
    is_active: true,
    sync_enabled: false,
  });

  useEffect(() => {
    if (config) {
      setFormData({
        api_token: config.api_token || '',
        webhook_url: config.webhook_url || '',
        public_key: config.public_key || 'fbyoqt8annmcw34tpump85ajwlw8q9yz',
        project_name: config.project_name || 'Loja de Bicicletas',
        is_active: config.is_active ?? true,
        sync_enabled: config.sync_enabled ?? false,
      });
    }
  }, [config]);

  const testTidioConnection = async () => {
    if (!formData.api_token) {
      toast({
        title: 'Token necessário',
        description: 'Informe o token da API do Tidio para testar a conexão.',
        variant: 'destructive',
      });
      return;
    }

    setTesting(true);
    try {
      const { data, error } = await supabase.functions.invoke('test-tidio-connection', {
        body: { api_token: formData.api_token }
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: 'Conexão testada',
          description: `Conexão com a API do Tidio funcionando corretamente. ${data.conversations_count || 0} conversas encontradas.`,
        });
      } else {
        throw new Error(data.error || 'Falha na conexão');
      }
    } catch (error) {
      console.error('Erro no teste de conexão:', error);
      toast({
        title: 'Erro na conexão',
        description: error.message || 'Não foi possível conectar com a API do Tidio.',
        variant: 'destructive',
      });
    } finally {
      setTesting(false);
    }
  };

  const saveConfig = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('tidio_config')
        .upsert([formData])
        .select();

      if (error) throw error;

      // Log da ação
      await supabase.rpc('log_admin_action', {
        action_type: 'tidio_config_save',
        target_table: 'tidio_config',
      });

      toast({
        title: 'Configuração salva',
        description: 'Configurações do Tidio foram atualizadas com sucesso.',
      });

      onConfigUpdate();
    } catch (error) {
      console.error('Erro ao salvar configuração:', error);
      toast({
        title: 'Erro ao salvar',
        description: 'Não foi possível salvar as configurações.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const generateWebhookUrl = () => {
    const baseUrl = window.location.origin;
    const webhookUrl = `${baseUrl}/api/tidio-webhook`;
    setFormData(prev => ({ ...prev, webhook_url: webhookUrl }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuração do Tidio
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="project_name">Nome do Projeto</Label>
              <Input
                id="project_name"
                value={formData.project_name}
                onChange={(e) => setFormData(prev => ({ ...prev, project_name: e.target.value }))}
                placeholder="Nome do seu projeto Tidio"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="public_key">Public Key</Label>
              <Input
                id="public_key"
                value={formData.public_key}
                onChange={(e) => setFormData(prev => ({ ...prev, public_key: e.target.value }))}
                placeholder="Chave pública do Tidio"
              />
              <p className="text-xs text-muted-foreground">
                Encontrada no código de instalação do widget
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="api_token">Token da API (Opcional)</Label>
            <Input
              id="api_token"
              type="password"
              value={formData.api_token}
              onChange={(e) => setFormData(prev => ({ ...prev, api_token: e.target.value }))}
              placeholder="Token para acessar a API do Tidio"
            />
            <p className="text-xs text-muted-foreground">
              Necessário para sincronizar conversas e analytics. Disponível no plano Plus+
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="webhook_url">Webhook URL (Opcional)</Label>
            <div className="flex gap-2">
              <Input
                id="webhook_url"
                value={formData.webhook_url}
                onChange={(e) => setFormData(prev => ({ ...prev, webhook_url: e.target.value }))}
                placeholder="URL para receber webhooks do Tidio"
              />
              <Button onClick={generateWebhookUrl} variant="outline" size="sm">
                Gerar
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Para receber notificações em tempo real das conversas
            </p>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div>
              <Label htmlFor="is_active">Widget Ativo</Label>
              <p className="text-xs text-muted-foreground">
                Controla se o widget do Tidio está ativo no site
              </p>
            </div>
            <Switch
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div>
              <Label htmlFor="sync_enabled">Sincronização Automática</Label>
              <p className="text-xs text-muted-foreground">
                Sincroniza conversas e dados automaticamente
              </p>
            </div>
            <Switch
              id="sync_enabled"
              checked={formData.sync_enabled}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, sync_enabled: checked }))}
              disabled={!formData.api_token}
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={saveConfig} disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Salvando...' : 'Salvar Configuração'}
            </Button>
            <Button 
              onClick={testTidioConnection} 
              variant="outline" 
              disabled={testing || !formData.api_token}
            >
              <TestTube className="h-4 w-4 mr-2" />
              {testing ? 'Testando...' : 'Testar Conexão'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Status da integração */}
      <Card>
        <CardHeader>
          <CardTitle>Status da Integração</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <span>Widget no Site</span>
              <Badge variant={formData.is_active ? "default" : "secondary"}>
                {formData.is_active ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                {formData.is_active ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <span>API Token</span>
              <Badge variant={formData.api_token ? "default" : "outline"}>
                {formData.api_token ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                {formData.api_token ? 'Configurado' : 'Não configurado'}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <span>Webhook</span>
              <Badge variant={formData.webhook_url ? "default" : "outline"}>
                {formData.webhook_url ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                {formData.webhook_url ? 'Configurado' : 'Não configurado'}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <span>Sincronização</span>
              <Badge variant={formData.sync_enabled ? "default" : "outline"}>
                {formData.sync_enabled ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                {formData.sync_enabled ? 'Ativa' : 'Inativa'}
              </Badge>
            </div>
          </div>

          {!formData.api_token && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Para usar recursos avançados como sincronização de conversas e analytics detalhadas, 
                você precisa de um plano Tidio Plus ou superior e configurar o token da API.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}