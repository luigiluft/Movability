import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Settings, AlertTriangle } from 'lucide-react';
import { useSecurityMonitoringContext } from '@/contexts/SecurityMonitoringContext';
import { ExecutiveSecurityDashboard } from './security/ExecutiveSecurityDashboard';
import { SecurityRecommendations } from './security/SecurityRecommendations';
import { SecuritySummaryReport } from './security/SecuritySummaryReport';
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
    <Tabs defaultValue="dashboard" className="space-y-6">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="dashboard">Visão Geral</TabsTrigger>
        <TabsTrigger value="recommendations">Recomendações</TabsTrigger>
        <TabsTrigger value="report">Relatório</TabsTrigger>
        <TabsTrigger value="technical">Técnico</TabsTrigger>
      </TabsList>

      <TabsContent value="dashboard" className="space-y-6">
        <ExecutiveSecurityDashboard 
          metrics={metrics}
          alerts={alerts}
          flowHealth={flowHealth}
        />
      </TabsContent>

      <TabsContent value="recommendations" className="space-y-6">
        <SecurityRecommendations 
          criticalAlerts={metrics.criticalAlerts}
          systemHealth={metrics.systemHealth}
        />
      </TabsContent>

      <TabsContent value="report" className="space-y-6">
        <SecuritySummaryReport 
          metrics={metrics}
          alerts={alerts}
        />
      </TabsContent>

      <TabsContent value="technical" className="space-y-6">
        {/* Technical Dashboard - Original Content */}
        <div className="grid gap-6">
          <SecurityMetricsCard metrics={metrics} />
          
          <SecurityAlertsCard 
            alerts={alerts}
            resolvedAlerts={resolvedAlerts}
            onResolveAlert={resolveAlert}
          />

          <FlowHealthCard 
            flows={flowHealth}
            onRefresh={handleRefresh}
            loading={isRefreshing}
          />
        </div>
      </TabsContent>
    </Tabs>
  );
};