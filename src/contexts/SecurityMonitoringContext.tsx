import React, { createContext, useContext, ReactNode } from 'react';
import { useSecurityMonitoring } from '@/hooks/useSecurityMonitoring';
import type { SecurityAlert, FlowHealth, SecurityMetrics } from '@/hooks/useSecurityMonitoring';

interface SecurityMonitoringContextType {
  alerts: SecurityAlert[];
  resolvedAlerts: SecurityAlert[];
  flowHealth: FlowHealth[];
  metrics: SecurityMetrics;
  loading: boolean;
  resolveAlert: (alertId: string) => void;
  runHealthChecks: () => Promise<void>;
  logSecurityEvent: (action: string, category: string, details?: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const SecurityMonitoringContext = createContext<SecurityMonitoringContextType | undefined>(undefined);

export const useSecurityMonitoringContext = () => {
  const context = useContext(SecurityMonitoringContext);
  if (!context) {
    throw new Error('useSecurityMonitoringContext must be used within a SecurityMonitoringProvider');
  }
  return context;
};

export const SecurityMonitoringProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const securityMonitoring = useSecurityMonitoring();

  return (
    <SecurityMonitoringContext.Provider value={securityMonitoring}>
      {children}
    </SecurityMonitoringContext.Provider>
  );
};