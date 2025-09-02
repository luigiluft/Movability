import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Download, 
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  Shield,
  Users,
  AlertTriangle
} from 'lucide-react';
import type { SecurityMetrics, SecurityAlert } from '@/hooks/useSecurityMonitoring';

interface SecuritySummaryReportProps {
  metrics: SecurityMetrics;
  alerts: SecurityAlert[];
}

export const SecuritySummaryReport = ({ 
  metrics, 
  alerts 
}: SecuritySummaryReportProps) => {
  const currentDate = new Date();
  const weekAgo = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  // Simulated weekly data for trend analysis
  const weeklyData = {
    previousHealth: 92,
    previousAlerts: 2,
    previousLogins: Math.floor(metrics.dataAccessAttempts * 0.8),
    securityScore: Math.round(metrics.systemHealth),
    improvement: metrics.systemHealth - 92
  };

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return TrendingUp;
    if (current < previous) return TrendingDown;
    return Minus;
  };

  const getTrendColor = (current: number, previous: number, reverse = false) => {
    const isUp = current > previous;
    if (reverse) {
      return isUp ? 'text-red-500' : 'text-green-500';
    }
    return isUp ? 'text-green-500' : 'text-red-500';
  };

  const reportSections = [
    {
      title: 'Saúde Geral do Sistema',
      current: Math.round(metrics.systemHealth),
      previous: weeklyData.previousHealth,
      unit: '%',
      description: 'Pontuação geral de segurança baseada em todos os componentes',
      icon: Shield
    },
    {
      title: 'Alertas de Segurança',
      current: metrics.totalAlerts,
      previous: weeklyData.previousAlerts,
      unit: '',
      description: 'Número total de alertas gerados esta semana',
      icon: AlertTriangle,
      reverse: true
    },
    {
      title: 'Atividade de Usuários',
      current: metrics.dataAccessAttempts,
      previous: weeklyData.previousLogins,
      unit: '',
      description: 'Número de acessos e interações no sistema',
      icon: Users
    },
    {
      title: 'Taxa de Sucesso Auth',
      current: Math.round(metrics.authSuccessRate),
      previous: 98,
      unit: '%',
      description: 'Porcentagem de autenticações bem-sucedidas',
      icon: Activity
    }
  ];

  const generateReportSummary = () => {
    const healthStatus = metrics.systemHealth >= 95 ? 'excelente' : 
                        metrics.systemHealth >= 80 ? 'boa' : 'precisa de atenção';
    
    return `Esta semana seu sistema manteve uma pontuação de segurança ${healthStatus} de ${Math.round(metrics.systemHealth)}%. 
            ${metrics.criticalAlerts > 0 ? 
              `Há ${metrics.criticalAlerts} alerta(s) crítico(s) que precisa(m) de atenção imediata.` : 
              'Não há alertas críticos no momento.'
            } 
            Seu site processou ${metrics.dataAccessAttempts} interações de usuários com ${Math.round(metrics.authSuccessRate)}% de taxa de sucesso na autenticação.`;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Relatório Semanal de Segurança
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              <Calendar className="h-3 w-3 mr-1" />
              {weekAgo.toLocaleDateString('pt-BR')} - {currentDate.toLocaleDateString('pt-BR')}
            </Badge>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" />
              Exportar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Executive Summary */}
        <div className="p-4 bg-muted/30 rounded-lg">
          <h3 className="font-semibold mb-2">Resumo Executivo</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {generateReportSummary()}
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reportSections.map((section, index) => {
            const TrendIcon = getTrendIcon(section.current, section.previous);
            const trendColor = getTrendColor(section.current, section.previous, section.reverse);
            const IconComponent = section.icon;
            const difference = section.current - section.previous;
            
            return (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <IconComponent className="h-5 w-5 text-muted-foreground" />
                  <h4 className="font-medium">{section.title}</h4>
                </div>
                
                <div className="flex items-center justify-between mb-2">
                  <div className="text-3xl font-bold">
                    {section.current}{section.unit}
                  </div>
                  <div className={`flex items-center gap-1 ${trendColor}`}>
                    <TrendIcon className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      {Math.abs(difference)}{section.unit}
                    </span>
                  </div>
                </div>
                
                <p className="text-xs text-muted-foreground">
                  {section.description}
                </p>
                
                <div className="mt-2 text-xs">
                  <span className="text-muted-foreground">Anterior: </span>
                  <span className="font-medium">
                    {section.previous}{section.unit}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Activity */}
        <div>
          <h3 className="font-semibold mb-3">Atividade Recente</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <div className="text-sm font-medium">Sistema de backup executado com sucesso</div>
                <div className="text-xs text-muted-foreground">Há 2 horas</div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <div className="text-sm font-medium">Verificação de segurança completada</div>
                <div className="text-xs text-muted-foreground">Há 6 horas</div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
              <div className="flex-1">
                <div className="text-sm font-medium">Sincronização com Shopify realizada</div>
                <div className="text-xs text-muted-foreground">Há 12 horas</div>
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="p-4 border-l-4 border-blue-500 bg-blue-50">
          <h3 className="font-semibold mb-2">Próximas Ações Recomendadas</h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {metrics.criticalAlerts > 0 && (
              <li>• Resolver {metrics.criticalAlerts} alerta(s) crítico(s) pendente(s)</li>
            )}
            <li>• Verificar configurações de backup semanalmente</li>
            <li>• Revisar logs de acesso mensalmente</li>
            <li>• Atualizar políticas de segurança trimestralmente</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};