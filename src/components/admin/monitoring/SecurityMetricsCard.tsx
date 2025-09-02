import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Activity,
  Lock,
  ShoppingCart,
  Database
} from 'lucide-react';
import type { SecurityMetrics } from '@/hooks/useSecurityMonitoring';

interface SecurityMetricsCardProps {
  metrics: SecurityMetrics;
}

export const SecurityMetricsCard = ({ metrics }: SecurityMetricsCardProps) => {
  const getHealthColor = (percentage: number) => {
    if (percentage >= 95) return 'text-green-500';
    if (percentage >= 80) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getHealthBadgeVariant = (percentage: number): 'default' | 'secondary' | 'destructive' => {
    if (percentage >= 95) return 'default';
    if (percentage >= 80) return 'secondary';
    return 'destructive';
  };

  const getTrendIcon = (value: number) => {
    if (value > 95) return TrendingUp;
    if (value < 80) return TrendingDown;
    return Minus;
  };

  const formatPercentage = (value: number) => `${Math.round(value)}%`;

  const metricsData = [
    {
      icon: Shield,
      title: 'Saúde do Sistema',
      value: metrics.systemHealth,
      description: 'Status geral de todos os componentes',
      color: getHealthColor(metrics.systemHealth),
    },
    {
      icon: Lock,
      title: 'Taxa de Sucesso Auth',
      value: metrics.authSuccessRate,
      description: 'Autenticações bem-sucedidas',
      color: getHealthColor(metrics.authSuccessRate),
    },
    {
      icon: ShoppingCart,
      title: 'Uptime Shopify',
      value: metrics.shopifyUptime,
      description: 'Disponibilidade da integração',
      color: getHealthColor(metrics.shopifyUptime),
    },
    {
      icon: Database,
      title: 'Acessos a Dados',
      value: metrics.dataAccessAttempts,
      isCount: true,
      description: 'Acessos nas últimas 24h',
      color: metrics.dataAccessAttempts > 50 ? 'text-yellow-500' : 'text-green-500',
    },
  ];

  const overallHealth = (
    metrics.systemHealth + 
    metrics.authSuccessRate + 
    metrics.shopifyUptime
  ) / 3;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Métricas de Segurança
          </CardTitle>
          <Badge variant={getHealthBadgeVariant(overallHealth)}>
            {formatPercentage(overallHealth)} Saudável
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold text-primary">{metrics.totalAlerts}</div>
            <div className="text-xs text-muted-foreground">Total de Alertas</div>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold text-destructive">{metrics.criticalAlerts}</div>
            <div className="text-xs text-muted-foreground">Alertas Críticos</div>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold text-green-500">
              {formatPercentage(overallHealth)}
            </div>
            <div className="text-xs text-muted-foreground">Saúde Geral</div>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold text-blue-500">{metrics.dataAccessAttempts}</div>
            <div className="text-xs text-muted-foreground">Acessos Hoje</div>
          </div>
        </div>

        {/* Detailed Metrics */}
        <div className="space-y-4">
          {metricsData.map((metric, index) => {
            const MetricIcon = metric.icon;
            const TrendIcon = getTrendIcon(metric.isCount ? 100 : metric.value);
            
            return (
              <div key={index} className="flex items-center gap-4 p-4 border rounded-lg">
                <MetricIcon className={`h-5 w-5 ${metric.color}`} />
                
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-sm">{metric.title}</h4>
                    <div className="flex items-center gap-2">
                      {!metric.isCount && (
                        <TrendIcon className={`h-4 w-4 ${metric.color}`} />
                      )}
                      <span className={`font-bold ${metric.color}`}>
                        {metric.isCount ? metric.value : formatPercentage(metric.value)}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-muted-foreground">{metric.description}</p>
                  
                  {!metric.isCount && (
                    <Progress 
                      value={metric.value} 
                      className="h-1"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};