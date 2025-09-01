import { CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SaveStatusIndicatorProps {
  status: 'saving' | 'saved' | 'error' | 'idle';
  className?: string;
}

export const SaveStatusIndicator = ({ status, className = '' }: SaveStatusIndicatorProps) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'saving':
        return {
          icon: Clock,
          text: 'Salvando...',
          variant: 'secondary' as const,
          className: 'text-accent'
        };
      case 'saved':
        return {
          icon: CheckCircle,
          text: 'Salvo',
          variant: 'default' as const,
          className: 'text-primary'
        };
      case 'error':
        return {
          icon: AlertCircle,
          text: 'Erro',
          variant: 'destructive' as const,
          className: 'text-destructive'
        };
      default:
        return null;
    }
  };

  const config = getStatusConfig();
  if (!config) return null;

  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className={`${config.className} ${className}`}>
      <Icon className="h-3 w-3 mr-1" />
      {config.text}
    </Badge>
  );
};