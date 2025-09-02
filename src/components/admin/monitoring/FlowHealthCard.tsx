import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Shield, 
  ShoppingCart, 
  Database, 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  RefreshCw 
} from 'lucide-react';
import type { FlowHealth } from '@/hooks/useSecurityMonitoring';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface FlowHealthCardProps {
  flows: FlowHealth[];
  onRefresh: () => void;
  loading?: boolean;
}

export const FlowHealthCard = ({ flows, onRefresh, loading }: FlowHealthCardProps) => {
  const getFlowIcon = (category: string) => {
    switch (category) {
      case 'auth':
        return Shield;
      case 'shopify':
        return ShoppingCart;
      case 'data':
        return Database;
      case 'system':
        return Activity;
      default:
        return Activity;
    }
  };

  const getFlowTitle = (category: string) => {
    switch (category) {
      case 'auth':
        return 'Autenticação';
      case 'shopify':
        return 'Shopify';
      case 'data':
        return 'Banco de Dados';
      case 'system':
        return 'Sistema';
      default:
        return category;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return CheckCircle;
      case 'warning':
        return AlertTriangle;
      case 'critical':
        return XCircle;
      default:
        return Activity;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-500';
      case 'warning':
        return 'text-yellow-500';
      case 'critical':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    switch (status) {
      case 'healthy':
        return 'default';
      case 'warning':
        return 'secondary';
      case 'critical':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'Saudável';
      case 'warning':
        return 'Atenção';
      case 'critical':
        return 'Crítico';
      default:
        return 'Desconhecido';
    }
  };

  const healthyFlows = flows.filter(flow => flow.status === 'healthy').length;
  const totalFlows = flows.length;
  const overallHealth = totalFlows > 0 ? (healthyFlows / totalFlows) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Monitoramento de Fluxos
            <Badge variant="outline" className="ml-2">
              {healthyFlows}/{totalFlows} Saudáveis
            </Badge>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Verificar
          </Button>
        </div>
        <div className="w-full bg-secondary rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300" 
            style={{ width: `${overallHealth}%` }}
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {flows.map((flow) => {
            const FlowIcon = getFlowIcon(flow.category);
            const StatusIcon = getStatusIcon(flow.status);
            
            return (
              <div
                key={flow.category}
                className="p-4 border rounded-lg space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FlowIcon className="h-4 w-4" />
                    <span className="font-medium text-sm">
                      {getFlowTitle(flow.category)}
                    </span>
                  </div>
                  <StatusIcon className={`h-4 w-4 ${getStatusColor(flow.status)}`} />
                </div>
                
                <div className="space-y-2">
                  <Badge variant={getStatusBadgeVariant(flow.status)} className="text-xs">
                    {getStatusLabel(flow.status)}
                  </Badge>
                  
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>{flow.details}</p>
                    
                    {flow.responseTime && (
                      <p>Tempo: {flow.responseTime}ms</p>
                    )}
                    
                    <p>
                      Última verificação:{' '}
                      {format(flow.lastCheck, 'HH:mm:ss', { locale: ptBR })}
                    </p>
                    
                    {flow.errorCount > 0 && (
                      <p className="text-destructive">
                        Erros: {flow.errorCount}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};