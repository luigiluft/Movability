import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  AlertTriangle, 
  Shield, 
  ShoppingCart, 
  Database, 
  Activity,
  X,
  CheckCircle,
  Clock
} from 'lucide-react';
import type { SecurityAlert } from '@/hooks/useSecurityMonitoring';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface SecurityAlertsCardProps {
  alerts: SecurityAlert[];
  resolvedAlerts: SecurityAlert[];
  onResolveAlert: (alertId: string) => void;
}

export const SecurityAlertsCard = ({ alerts, resolvedAlerts, onResolveAlert }: SecurityAlertsCardProps) => {
  const getCategoryIcon = (category: string) => {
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
        return AlertTriangle;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'critical':
        return 'text-red-500';
      case 'warning':
        return 'text-yellow-500';
      case 'info':
        return 'text-blue-500';
      default:
        return 'text-gray-500';
    }
  };

  const getTypeBadgeVariant = (type: string): 'default' | 'secondary' | 'destructive' => {
    switch (type) {
      case 'critical':
        return 'destructive';
      case 'warning':
        return 'secondary';
      case 'info':
        return 'default';
      default:
        return 'secondary';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'critical':
        return 'Crítico';
      case 'warning':
        return 'Atenção';
      case 'info':
        return 'Info';
      default:
        return type;
    }
  };

  const criticalCount = alerts.filter(alert => alert.type === 'critical').length;
  const warningCount = alerts.filter(alert => alert.type === 'warning').length;

  return (
    <div className="grid gap-6">
      {/* Active Alerts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Alertas de Segurança Ativos
              {alerts.length > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {alerts.length}
                </Badge>
              )}
            </CardTitle>
            <div className="flex gap-2">
              {criticalCount > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {criticalCount} Críticos
                </Badge>
              )}
              {warningCount > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {warningCount} Avisos
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {alerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
              <p className="text-lg font-medium">Nenhum alerta ativo</p>
              <p className="text-sm">Todos os sistemas estão operando normalmente</p>
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert) => {
                const CategoryIcon = getCategoryIcon(alert.category);
                
                return (
                  <Alert key={alert.id} className="relative">
                    <div className="flex items-start gap-3">
                      <CategoryIcon className={`h-4 w-4 mt-0.5 ${getTypeColor(alert.type)}`} />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{alert.title}</h4>
                          <div className="flex items-center gap-2">
                            <Badge variant={getTypeBadgeVariant(alert.type)} className="text-xs">
                              {getTypeLabel(alert.type)}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onResolveAlert(alert.id)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <AlertDescription className="text-sm">
                          {alert.message}
                        </AlertDescription>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(alert.timestamp, 'dd/MM/yyyy HH:mm:ss', { locale: ptBR })}
                        </div>
                      </div>
                    </div>
                  </Alert>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recently Resolved Alerts */}
      {resolvedAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Alertas Resolvidos Recentemente
              <Badge variant="outline" className="ml-2">
                {resolvedAlerts.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {resolvedAlerts.slice(0, 5).map((alert) => {
                const CategoryIcon = getCategoryIcon(alert.category);
                
                return (
                  <div key={alert.id} className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
                    <CategoryIcon className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1">
                      <h5 className="font-medium text-sm text-muted-foreground">{alert.title}</h5>
                      <p className="text-xs text-muted-foreground">{alert.message}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      Resolvido
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};