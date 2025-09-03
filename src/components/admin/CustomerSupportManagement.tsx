import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, Loader2, MessageCircle, Users, Clock, TrendingUp, Settings, CheckCircle, AlertCircle, TestTube } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { TidioConfig } from './tidio/TidioConfig';
import { ConversationsList } from './tidio/ConversationsList';
import { SupportMetrics } from './tidio/SupportMetrics';
import { SupportAnalytics } from './tidio/SupportAnalytics';

interface SupportStats {
  totalConversations: number;
  activeConversations: number;
  resolvedToday: number;
  avgResponseTime: number;
  satisfactionRating: number;
}

export function CustomerSupportManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'error' | 'plan_limited'>('unknown');
  const [stats, setStats] = useState<SupportStats>({
    totalConversations: 0,
    activeConversations: 0,
    resolvedToday: 0,
    avgResponseTime: 0,
    satisfactionRating: 0,
  });
  const [tidioConfig, setTidioConfig] = useState<any>(null);

  useEffect(() => {
    loadTidioConfig();
    loadStats();
  }, []);

  const loadTidioConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('tidio_config')
        .select('*')
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      setTidioConfig(data);
    } catch (error) {
      console.error('Erro ao carregar configuração Tidio:', error);
    }
  };

  const loadStats = async () => {
    try {
      // Carregar estatísticas básicas
      const { data: conversations } = await supabase
        .from('tidio_conversations')
        .select('status, rating, created_at, updated_at');

      if (conversations) {
        const active = conversations.filter(c => c.status === 'active').length;
        const today = new Date().toISOString().split('T')[0];
        const resolvedToday = conversations.filter(c => 
          c.status === 'resolved' && 
          c.updated_at?.startsWith(today)
        ).length;

        const ratingsSum = conversations
          .filter(c => c.rating)
          .reduce((sum, c) => sum + (c.rating || 0), 0);
        const ratingsCount = conversations.filter(c => c.rating).length;

        setStats({
          totalConversations: conversations.length,
          activeConversations: active,
          resolvedToday,
          avgResponseTime: 2.5, // placeholder
          satisfactionRating: ratingsCount > 0 ? ratingsSum / ratingsCount : 0,
        });
      }
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const refreshData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadTidioConfig(),
        loadStats()
      ]);
      
      toast({
        title: 'Dados atualizados',
        description: 'Estatísticas do atendimento foram atualizadas.',
      });
    } catch (error) {
      toast({
        title: 'Erro ao atualizar',
        description: 'Não foi possível atualizar os dados.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const testTidioConnection = async () => {
    setLoading(true);
    try {
      if (!tidioConfig?.public_key) {
        toast({
          title: 'Configuração necessária',
          description: 'Configure o Public Key do Tidio antes de testar.',
          variant: 'destructive',
        });
        setConnectionStatus('error');
        return;
      }

      const { data, error } = await supabase.functions.invoke('test-tidio-connection');
      
      if (error) throw error;
      
      if (data?.success) {
        toast({
          title: 'Conexão bem-sucedida',
          description: data?.message || 'Tidio conectado com sucesso!',
        });
        setConnectionStatus('connected');
      } else {
        const errorMsg = data?.error || '';
        let toastDescription = data?.details || 'Verificar credenciais do Tidio nas configurações do Supabase.';
        
        // Detectar limitação de plano
        if (errorMsg.includes('plano') || errorMsg.includes('não disponível') || data?.diagnostic?.plan_restriction) {
          toastDescription = 'OpenAPI não disponível no plano atual. Widget básico funciona normalmente.';
          toast({
            title: 'ℹ️ Limitação de Plano',
            description: toastDescription,
          });
          setConnectionStatus('plan_limited');
        } else {
          toast({
            title: 'Erro na conexão',
            description: toastDescription,
            variant: 'destructive',
          });
          setConnectionStatus('error');
        }
      }
    } catch (error) {
      console.error('Connection test error:', error);
      toast({
        title: 'Falha no teste',
        description: 'Não foi possível testar a conexão com Tidio. Verifique as credenciais no Supabase.',
        variant: 'destructive',
      });
      setConnectionStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const syncWithTidio = async () => {
    if (!tidioConfig?.public_key) {
      toast({
        title: 'Configuração necessária',
        description: 'Configure o Public Key do Tidio antes de sincronizar.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('tidio-sync');

      if (error) throw error;

      if (data?.success) {
        await loadStats(); // Recarregar estatísticas
        setConnectionStatus('connected');
        toast({
          title: 'Sincronização concluída',
          description: `${data.synced || 0} novas conversas e ${data.updated || 0} atualizadas.`,
        });
      } else {
        setConnectionStatus('error');
        throw new Error(data?.error || 'Falha na sincronização');
      }
    } catch (error) {
      console.error('Erro na sincronização:', error);
      setConnectionStatus('error');
      toast({
        title: 'Erro na sincronização',
        description: error.message || 'Não foi possível sincronizar com o Tidio. Verifique as credenciais no Supabase.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header com estatísticas rápidas */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Atendimento</h1>
          <p className="text-muted-foreground">Tidio Chat - Conversas e Analytics</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={testTidioConnection} 
            disabled={loading} 
            variant="outline"
            size="sm"
          >
            <TestTube className={`h-4 w-4 mr-2 ${loading ? 'animate-pulse' : ''}`} />
            Testar Integração
          </Button>
          <Button onClick={refreshData} disabled={loading} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
          <Button 
            onClick={syncWithTidio} 
            disabled={loading || !tidioConfig?.public_key}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Sincronizar Tidio
          </Button>
        </div>
      </div>

      {/* Status da Integração */}
      <Card className={`border-l-4 ${
        connectionStatus === 'connected' ? 'border-l-green-500 bg-green-50/50' : 
        connectionStatus === 'error' ? 'border-l-red-500 bg-red-50/50' : 
        connectionStatus === 'plan_limited' ? 'border-l-amber-500 bg-amber-50/50' :
        'border-l-gray-300'
      }`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <TestTube className="h-5 w-5" />
              Status da Integração Tidio
            </CardTitle>
            <div className="flex items-center gap-2">
              {connectionStatus === 'connected' && (
                <>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                    Conectado
                  </Badge>
                </>
              )}
              {connectionStatus === 'error' && (
                <>
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <Badge variant="outline" className="bg-red-100 text-red-700 border-red-300">
                    Erro de Conexão
                  </Badge>
                </>
              )}
              {connectionStatus === 'plan_limited' && (
                <>
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-300">
                    Limitado por Plano
                  </Badge>
                </>
              )}
              {connectionStatus === 'unknown' && (
                <Badge variant="outline">Status Desconhecido</Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {tidioConfig?.public_key 
              ? `Public Key configurado ${connectionStatus === 'connected' ? '✅' : ''}. Use "Testar Integração" para verificar a conexão.`
              : '⚠️ Configure o Public Key do Tidio na aba Configurações para habilitar a integração.'
            }
          </p>
        </CardContent>
      </Card>

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MessageCircle className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Total Conversas</p>
                <p className="text-lg font-semibold">{stats.totalConversations}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-xs text-muted-foreground">Conversas Ativas</p>
                <p className="text-lg font-semibold text-green-600">{stats.activeConversations}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-xs text-muted-foreground">Resolvidas Hoje</p>
                <p className="text-lg font-semibold text-blue-600">{stats.resolvedToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-xs text-muted-foreground">Tempo Resposta</p>
                <p className="text-lg font-semibold text-orange-600">{stats.avgResponseTime}min</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="w-full justify-center">
                ⭐ {stats.satisfactionRating.toFixed(1)}/5.0
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-1">Satisfação</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs principais */}
      <Tabs defaultValue="conversations" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="conversations">Conversas</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="metrics">Métricas</TabsTrigger>
          <TabsTrigger value="config">Configurações</TabsTrigger>
        </TabsList>

        <TabsContent value="conversations" className="space-y-4">
          <ConversationsList onStatsUpdate={loadStats} />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <SupportAnalytics />
        </TabsContent>

        <TabsContent value="metrics" className="space-y-4">
          <SupportMetrics />
        </TabsContent>

        <TabsContent value="config" className="space-y-4">
          <TidioConfig config={tidioConfig} onConfigUpdate={loadTidioConfig} />
        </TabsContent>
      </Tabs>
    </div>
  );
}