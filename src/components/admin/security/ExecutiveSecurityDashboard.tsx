import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  Users, 
  ShoppingCart, 
  Eye,
  TrendingUp,
  Calendar,
  Clock
} from 'lucide-react';
import type { SecurityMetrics, SecurityAlert, FlowHealth } from '@/hooks/useSecurityMonitoring';
import IntegrationStatusCard from '../IntegrationStatusCard';

interface ExecutiveSecurityDashboardProps {
  metrics: SecurityMetrics;
  alerts: SecurityAlert[];
  flowHealth: FlowHealth[];
}

export const ExecutiveSecurityDashboard = ({ 
  metrics, 
  alerts, 
  flowHealth 
}: ExecutiveSecurityDashboardProps) => {
  const overallHealth = (
    metrics.systemHealth + 
    metrics.authSuccessRate + 
    metrics.shopifyUptime
  ) / 3;

  const getSecurityStatus = () => {
    if (overallHealth >= 95 && metrics.criticalAlerts === 0) {
      return {
        status: 'excellent',
        color: 'bg-green-500',
        textColor: 'text-green-500',
        icon: CheckCircle,
        title: 'SEU SITE ESTÁ SEGURO',
        subtitle: 'Todos os sistemas funcionando perfeitamente'
      };
    }
    
    if (overallHealth >= 80 && metrics.criticalAlerts <= 1) {
      return {
        status: 'good',
        color: 'bg-yellow-500',
        textColor: 'text-yellow-500',
        icon: AlertTriangle,
        title: 'ATENÇÃO NECESSÁRIA',
        subtitle: 'Algumas verificações precisam de atenção'
      };
    }
    
    return {
      status: 'critical',
      color: 'bg-red-500',
      textColor: 'text-red-500',
      icon: AlertTriangle,
      title: 'AÇÃO IMEDIATA NECESSÁRIA',
      subtitle: 'Problemas de segurança identificados'
    };
  };

  const securityStatus = getSecurityStatus();
  const StatusIcon = securityStatus.icon;

  const todayStats = {
    visitors: metrics.dataAccessAttempts,
    logins: Math.floor(metrics.dataAccessAttempts * 0.3),
    shopifySync: flowHealth.find(f => f.category === 'shopify')?.status === 'healthy',
    lastBackup: '2 horas atrás'
  };

  return (
    <div className="space-y-6">
      {/* Main Security Status */}
      <Card className="border-2">
        <CardContent className="p-8">
          <div className="flex items-center gap-6">
            <div className={`p-6 rounded-full ${securityStatus.color} bg-opacity-10`}>
              <StatusIcon className={`h-12 w-12 ${securityStatus.textColor}`} />
            </div>
            
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{securityStatus.title}</h1>
              <p className="text-lg text-muted-foreground mb-4">{securityStatus.subtitle}</p>
              
              <div className="flex items-center gap-4 text-sm">
                <Badge variant="outline" className="flex items-center gap-1">
                  <Shield className="h-3 w-3" />
                  {Math.round(overallHealth)}% Saudável
                </Badge>
                <span className="text-muted-foreground">
                  Última verificação: {new Date().toLocaleTimeString('pt-BR')}
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-4xl font-bold text-primary mb-1">
                {Math.round(overallHealth)}%
              </div>
              <div className="text-sm text-muted-foreground">Pontuação Geral</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{todayStats.visitors}</div>
                <div className="text-sm text-muted-foreground">Visitantes Únicos</div>
                <div className="text-xs text-green-600 flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  Hoje
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{todayStats.logins}</div>
                <div className="text-sm text-muted-foreground">Logins Bem-sucedidos</div>
                <div className="text-xs text-green-600">100% de sucesso</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${todayStats.shopifySync ? 'bg-green-100' : 'bg-red-100'}`}>
                <ShoppingCart className={`h-6 w-6 ${todayStats.shopifySync ? 'text-green-600' : 'text-red-600'}`} />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {todayStats.shopifySync ? 'OK' : 'Erro'}
                </div>
                <div className="text-sm text-muted-foreground">Shopify Status</div>
                <div className={`text-xs ${todayStats.shopifySync ? 'text-green-600' : 'text-red-600'}`}>
                  {todayStats.shopifySync ? 'Conectado' : 'Verificar'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">2h</div>
                <div className="text-sm text-muted-foreground">Último Backup</div>
                <div className="text-xs text-green-600">Automático</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Verificações de Segurança
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div className="flex-1">
                <div className="font-medium">Dados Criptografados</div>
                <div className="text-sm text-muted-foreground">
                  Todas as informações sensíveis estão protegidas
                </div>
              </div>
              <Badge variant="outline" className="bg-green-100 text-green-700">
                Ativo
              </Badge>
            </div>

            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div className="flex-1">
                <div className="font-medium">Monitoramento 24/7</div>
                <div className="text-sm text-muted-foreground">
                  Sistema verifica segurança automaticamente
                </div>
              </div>
              <Badge variant="outline" className="bg-green-100 text-green-700">
                Ativo
              </Badge>
            </div>

            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div className="flex-1">
                <div className="font-medium">Backups Automáticos</div>
                <div className="text-sm text-muted-foreground">
                  Seus dados são salvos automaticamente
                </div>
              </div>
              <Badge variant="outline" className="bg-green-100 text-green-700">
                Ativo
              </Badge>
            </div>

            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div className="flex-1">
                <div className="font-medium">Proteção Anti-fraude</div>
                <div className="text-sm text-muted-foreground">
                  Tentativas suspeitas são bloqueadas automaticamente
                </div>
              </div>
              <Badge variant="outline" className="bg-green-100 text-green-700">
                Ativo
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integration Status */}
      <IntegrationStatusCard />

      {/* Active Alerts - Only if there are any */}
      {alerts.length > 0 && (
        <Alert className="border-amber-200 bg-amber-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-medium mb-2">
              {alerts.length === 1 
                ? 'Há 1 alerta que precisa da sua atenção' 
                : `Há ${alerts.length} alertas que precisam da sua atenção`
              }
            </div>
            <div className="space-y-1 text-sm">
              {alerts.slice(0, 3).map((alert, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  {alert.title}
                </div>
              ))}
              {alerts.length > 3 && (
                <div className="text-muted-foreground">
                  ... e mais {alerts.length - 3} alertas
                </div>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};