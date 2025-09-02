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
    client_id: '',
    client_secret: '',
    webhook_url: '',
    public_key: 'fbyoqt8annmcw34tpump85ajwlw8q9yz',
    project_name: 'Loja de Bicicletas',
    is_active: true,
    sync_enabled: false,
  });

  useEffect(() => {
    if (config) {
      setFormData({
        client_id: config.client_id || '',
        client_secret: config.client_secret || '',
        webhook_url: config.webhook_url || '',
        public_key: config.public_key || 'fbyoqt8annmcw34tpump85ajwlw8q9yz',
        project_name: config.project_name || 'Loja de Bicicletas',
        is_active: config.is_active ?? true,
        sync_enabled: config.sync_enabled ?? false,
      });
    }
  }, [config]);

  const testTidioConnection = async () => {
    if (!formData.client_id || !formData.client_secret) {
      toast({
        title: 'Credenciais necessárias',
        description: 'Informe o Client ID e Client Secret do Tidio para testar a conexão.',
        variant: 'destructive',
      });
      return;
    }

    setTesting(true);
    try {
      const { data, error } = await supabase.functions.invoke('test-tidio-connection', {
        body: { 
          client_id: formData.client_id,
          client_secret: formData.client_secret 
        }
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: 'Conexão testada',
          description: `Conexão com a API do Tidio funcionando corretamente. ${data.operators_count || 0} operadores encontrados.`,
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
            <Label htmlFor="client_id">Client ID (OpenAPI)</Label>
            <Input
              id="client_id"
              value={formData.client_id}
              onChange={(e) => setFormData(prev => ({ ...prev, client_id: e.target.value }))}
              placeholder="ci_xxxxxxxxxxxxxxxxxx"
            />
            <p className="text-xs text-muted-foreground">
              Client ID para acessar a OpenAPI do Tidio
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="client_secret">Client Secret (OpenAPI)</Label>
            <Input
              id="client_secret"
              type="password"
              value={formData.client_secret}
              onChange={(e) => setFormData(prev => ({ ...prev, client_secret: e.target.value }))}
              placeholder="cs_xxxxxxxxxxxxxxxxxx"
            />
            <p className="text-xs text-muted-foreground">
              Client Secret para acessar a OpenAPI do Tidio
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
              disabled={!formData.client_id || !formData.client_secret}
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
              disabled={testing || !formData.client_id || !formData.client_secret}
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
              <span>Client ID</span>
              <Badge variant={formData.client_id ? "default" : "outline"}>
                {formData.client_id ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                {formData.client_id ? 'Configurado' : 'Não configurado'}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <span>Client Secret</span>
              <Badge variant={formData.client_secret ? "default" : "outline"}>
                {formData.client_secret ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                {formData.client_secret ? 'Configurado' : 'Não configurado'}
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

          {(!formData.client_id || !formData.client_secret) && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Para usar recursos avançados como sincronização de conversas e analytics detalhadas, 
                você precisa configurar as credenciais da OpenAPI do Tidio (Client ID e Client Secret).
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}