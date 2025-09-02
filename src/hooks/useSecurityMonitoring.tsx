import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SecurityAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  category: 'auth' | 'shopify' | 'data' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  resolved: boolean;
}

export interface FlowHealth {
  category: string;
  status: 'healthy' | 'warning' | 'critical' | 'unknown';
  lastCheck: Date;
  responseTime?: number;
  errorCount: number;
  details: string;
}

export interface SecurityMetrics {
  totalAlerts: number;
  criticalAlerts: number;
  authSuccessRate: number;
  shopifyUptime: number;
  dataAccessAttempts: number;
  systemHealth: number;
}

export const useSecurityMonitoring = () => {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [flowHealth, setFlowHealth] = useState<FlowHealth[]>([]);
  const [metrics, setMetrics] = useState<SecurityMetrics>({
    totalAlerts: 0,
    criticalAlerts: 0,
    authSuccessRate: 100,
    shopifyUptime: 100,
    dataAccessAttempts: 0,
    systemHealth: 100,
  });
  const [loading, setLoading] = useState(true);

  // Load security audit logs and calculate metrics
  const loadSecurityData = useCallback(async () => {
    try {
      const { data: logs, error } = await supabase
        .from('security_audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Error loading security data:', error);
        return;
      }

      // Calculate metrics from logs
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const recentLogs = logs?.filter(log => new Date(log.created_at) > oneHourAgo) || [];

      // Calculate success rates
      const authLogs = recentLogs.filter(log => log.action === 'admin_check');
      const authSuccessRate = authLogs.length > 0 
        ? (authLogs.filter(log => log.success).length / authLogs.length) * 100 
        : 100;

      // Generate alerts based on patterns
      const newAlerts: SecurityAlert[] = [];
      const failedAuthAttempts = authLogs.filter(log => !log.success);
      
      if (failedAuthAttempts.length > 3) {
        newAlerts.push({
          id: 'auth-failures',
          type: 'critical',
          category: 'auth',
          title: 'Múltiplas Falhas de Autenticação',
          message: `${failedAuthAttempts.length} tentativas de acesso falharam na última hora`,
          timestamp: now,
          resolved: false,
        });
      }

      // Check for data access anomalies
      const dataAccessLogs = recentLogs.filter(log => 
        log.table_name === 'shopify_orders' || 
        log.table_name === 'shopify_config'
      );
      
      if (dataAccessLogs.length > 20) {
        newAlerts.push({
          id: 'high-data-access',
          type: 'warning',
          category: 'data',
          title: 'Alto Volume de Acesso a Dados',
          message: `${dataAccessLogs.length} acessos a dados sensíveis na última hora`,
          timestamp: now,
          resolved: false,
        });
      }

      setAlerts(newAlerts);
      setMetrics({
        totalAlerts: newAlerts.length,
        criticalAlerts: newAlerts.filter(a => a.type === 'critical').length,
        authSuccessRate,
        shopifyUptime: 100, // Will be updated by Shopify monitor
        dataAccessAttempts: dataAccessLogs.length,
        systemHealth: authSuccessRate > 90 ? 100 : 80,
      });

    } catch (error) {
      console.error('Error in loadSecurityData:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Monitor specific flows
  const checkAuthFlow = useCallback(async (): Promise<FlowHealth> => {
    const startTime = Date.now();
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const responseTime = Date.now() - startTime;
      
      return {
        category: 'auth',
        status: session ? 'healthy' : 'warning',
        lastCheck: new Date(),
        responseTime,
        errorCount: 0,
        details: session ? 'Sessão ativa' : 'Nenhuma sessão ativa',
      };
    } catch (error) {
      return {
        category: 'auth',
        status: 'critical',
        lastCheck: new Date(),
        responseTime: Date.now() - startTime,
        errorCount: 1,
        details: 'Erro ao verificar autenticação',
      };
    }
  }, []);

  const checkShopifyFlow = useCallback(async (): Promise<FlowHealth> => {
    const startTime = Date.now();
    
    try {
      const { data, error } = await supabase.functions.invoke('get-shopify-config');
      const responseTime = Date.now() - startTime;
      
      if (error || !data?.success) {
        return {
          category: 'shopify',
          status: 'warning',
          lastCheck: new Date(),
          responseTime,
          errorCount: 1,
          details: 'Configuração Shopify não encontrada',
        };
      }
      
      return {
        category: 'shopify',
        status: 'healthy',
        lastCheck: new Date(),
        responseTime,
        errorCount: 0,
        details: 'Conexão Shopify ativa',
      };
    } catch (error) {
      return {
        category: 'shopify',
        status: 'critical',
        lastCheck: new Date(),
        responseTime: Date.now() - startTime,
        errorCount: 1,
        details: 'Erro na conexão Shopify',
      };
    }
  }, []);

  const checkDataFlow = useCallback(async (): Promise<FlowHealth> => {
    const startTime = Date.now();
    
    try {
      const { count, error } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });
      
      const responseTime = Date.now() - startTime;
      
      if (error) {
        return {
          category: 'data',
          status: 'critical',
          lastCheck: new Date(),
          responseTime,
          errorCount: 1,
          details: 'Erro ao acessar dados',
        };
      }
      
      return {
        category: 'data',
        status: 'healthy',
        lastCheck: new Date(),
        responseTime,
        errorCount: 0,
        details: `${count} produtos em banco`,
      };
    } catch (error) {
      return {
        category: 'data',
        status: 'critical',
        lastCheck: new Date(),
        responseTime: Date.now() - startTime,
        errorCount: 1,
        details: 'Falha no acesso ao banco',
      };
    }
  }, []);

  const checkSystemFlow = useCallback(async (): Promise<FlowHealth> => {
    const startTime = Date.now();
    
    try {
      // Test basic system health by checking if we can read from audit logs
      const { data, error } = await supabase
        .from('security_audit_logs')
        .select('id')
        .limit(1);
      
      const responseTime = Date.now() - startTime;
      
      if (error) {
        return {
          category: 'system',
          status: 'critical',
          lastCheck: new Date(),
          responseTime,
          errorCount: 1,
          details: 'Sistema com problemas',
        };
      }
      
      const healthScore = responseTime < 1000 ? 'healthy' : responseTime < 3000 ? 'warning' : 'critical';
      
      return {
        category: 'system',
        status: healthScore,
        lastCheck: new Date(),
        responseTime,
        errorCount: 0,
        details: `Sistema responsivo (${responseTime}ms)`,
      };
    } catch (error) {
      return {
        category: 'system',
        status: 'critical',
        lastCheck: new Date(),
        responseTime: Date.now() - startTime,
        errorCount: 1,
        details: 'Sistema indisponível',
      };
    }
  }, []);

  const runHealthChecks = useCallback(async () => {
    const [authHealth, shopifyHealth, dataHealth, systemHealth] = await Promise.all([
      checkAuthFlow(),
      checkShopifyFlow(),
      checkDataFlow(),
      checkSystemFlow(),
    ]);

    setFlowHealth([authHealth, shopifyHealth, dataHealth, systemHealth]);
    
    // Update metrics based on health checks
    const healthyFlows = [authHealth, shopifyHealth, dataHealth, systemHealth]
      .filter(flow => flow.status === 'healthy').length;
    
    const systemHealthPercentage = (healthyFlows / 4) * 100;
    
    setMetrics(prev => ({
      ...prev,
      systemHealth: systemHealthPercentage,
      shopifyUptime: shopifyHealth.status === 'healthy' ? 100 : shopifyHealth.status === 'warning' ? 70 : 0,
    }));
  }, [checkAuthFlow, checkShopifyFlow, checkDataFlow, checkSystemFlow]);

  const resolveAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
  }, []);

  const logSecurityEvent = useCallback(async (
    action: string,
    category: string,
    details?: string
  ) => {
    try {
      await supabase.rpc('log_admin_action', {
        action_type: action,
        target_table: category,
        target_id: null
      });
    } catch (error) {
      console.error('Error logging security event:', error);
    }
  }, []);

  // Initialize and set up intervals
  useEffect(() => {
    loadSecurityData();
    runHealthChecks();

    // Refresh data every 30 seconds
    const dataInterval = setInterval(loadSecurityData, 30000);
    
    // Run health checks every minute
    const healthInterval = setInterval(runHealthChecks, 60000);

    return () => {
      clearInterval(dataInterval);
      clearInterval(healthInterval);
    };
  }, [loadSecurityData, runHealthChecks]);

  return {
    alerts: alerts.filter(alert => !alert.resolved),
    resolvedAlerts: alerts.filter(alert => alert.resolved),
    flowHealth,
    metrics,
    loading,
    resolveAlert,
    runHealthChecks,
    logSecurityEvent,
    refreshData: loadSecurityData,
  };
};