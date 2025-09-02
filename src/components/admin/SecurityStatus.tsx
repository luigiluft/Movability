import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, AlertTriangle, CheckCircle, Settings, ExternalLink, Activity, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSecurityMonitoringContext } from '@/contexts/SecurityMonitoringContext';
import { FlowHealthCard } from './monitoring/FlowHealthCard';
import { SecurityAlertsCard } from './monitoring/SecurityAlertsCard';
import { SecurityMetricsCard } from './monitoring/SecurityMetricsCard';

export const SecurityStatus = () => {
  const { 
    alerts, 
    resolvedAlerts, 
    flowHealth, 
    metrics, 
    loading,
    resolveAlert,
    runHealthChecks,
    refreshData 
  } = useSecurityMonitoringContext();
  
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        runHealthChecks(),
        refreshData()
      ]);
    } finally {
      setIsRefreshing(false);
    }
  };

  const securityChecks = [
    {
      name: 'Criptografia de Dados Sensíveis',
      status: 'implemented',
      description: 'Tokens do Shopify são criptografados usando AES-256'
    },
    {
      name: 'Mascaramento de Dados',
      status: 'implemented', 
      description: 'E-mails e telefones são mascarados para usuários não-admin'
    },
    {
      name: 'Logs de Auditoria',
      status: 'implemented',
      description: 'Todas as ações administrativas são registradas'
    },
    {
      name: 'RLS (Row Level Security)',
      status: 'implemented',
      description: 'Políticas de segurança a nível de linha ativas'
    },
    {
      name: 'Monitoramento em Tempo Real',
      status: 'implemented',
      description: 'Sistema de monitoramento ativo de todos os fluxos críticos'
    }
  ];

  const manualConfigurations = [
    {
      name: 'Tempo de Expiração OTP',
      status: 'completed',
      description: 'Configurado para 600 segundos',
      action: 'Verificar configuração',
      link: 'https://supabase.com/dashboard/project/lamhepmllhvllfltzxbv/auth/policies'
    },
    {
      name: 'Proteção contra Senhas Vazadas',
      status: 'completed', 
      description: 'Ativada verificação de senhas comprometidas',
      action: 'Verificar no Dashboard',
      link: 'https://supabase.com/dashboard/project/lamhepmllhvllfltzxbv/auth/policies'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'implemented':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Implementado</Badge>;
      case 'completed':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Concluído</Badge>;
      case 'pending':
        return <Badge variant="secondary"><Settings className="w-3 h-3 mr-1" />Manual</Badge>;
      default:
        return <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />Pendente</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Real-time Security Dashboard */}
      <div className="grid gap-6">
        {/* Security Metrics Overview */}
        <SecurityMetricsCard metrics={metrics} />

        {/* Active Security Alerts */}
        <SecurityAlertsCard 
          alerts={alerts}
          resolvedAlerts={resolvedAlerts}
          onResolveAlert={resolveAlert}
        />

        {/* Flow Health Monitoring */}
        <FlowHealthCard 
          flows={flowHealth}
          onRefresh={handleRefresh}
          loading={isRefreshing}
        />
      </div>

      {/* Traditional Security Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Status de Segurança da Plataforma
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing || loading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing || loading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4">
            {securityChecks.map((check, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium">{check.name}</h4>
                  <p className="text-sm text-muted-foreground">{check.description}</p>
                </div>
                <div className="ml-4">
                  {getStatusBadge(check.status)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Configurações Manuais Necessárias
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              As seguintes configurações precisam ser feitas manualmente no Supabase Dashboard para completar a implementação de segurança.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4">
            {manualConfigurations.map((config, index) => (
              <div 
                key={index} 
                className={`flex items-center justify-between p-3 border rounded-lg ${
                  config.status === 'completed' 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <div className="flex-1">
                  <h4 className="font-medium">{config.name}</h4>
                  <p className="text-sm text-muted-foreground">{config.description}</p>
                </div>
                <div className="ml-4 flex items-center gap-2">
                  {getStatusBadge(config.status)}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(config.link, '_blank')}
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    {config.action}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Status Atualizado:</strong>
              <br />
              ✅ <strong>OTP Expiry:</strong> Configurado para 600 segundos (10 minutos)
              <br />
              ✅ <strong>Access Token:</strong> Configurado para 3600 segundos (1 hora)
              <br />
              ✅ <strong>Leaked Password Protection:</strong> Ativada proteção contra senhas vazadas
              <br />
              ✅ <strong>Monitoramento Ativo:</strong> Sistema de alertas em tempo real implementado
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Melhorias Implementadas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Criptografia AES-256</h4>
                <p className="text-sm text-muted-foreground">Tokens do Shopify são criptografados em repouso</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Mascaramento de Dados</h4>
                <p className="text-sm text-muted-foreground">Informações sensíveis são mascaradas para não-admins</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Auditoria Completa</h4>
                <p className="text-sm text-muted-foreground">Logs de todas as ações administrativas e acesso a dados sensíveis</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">RLS Fortalecido</h4>
                <p className="text-sm text-muted-foreground">Políticas de segurança a nível de linha com validações aprimoradas</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};