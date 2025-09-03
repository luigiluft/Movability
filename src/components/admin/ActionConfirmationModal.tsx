import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Info, Settings, Database, FileText, Shield } from 'lucide-react';

interface ActionData {
  type: string;
  description: string;
  data: any;
  requiresConfirmation: boolean;
  details?: string[];
  impact?: 'low' | 'medium' | 'high';
  category?: 'sync' | 'config' | 'data' | 'report' | 'security';
}

interface ActionConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  action: ActionData | null;
}

const getActionIcon = (category?: string) => {
  switch (category) {
    case 'sync':
      return <Database className="h-5 w-5" />;
    case 'config':
      return <Settings className="h-5 w-5" />;
    case 'data':
      return <Database className="h-5 w-5" />;
    case 'report':
      return <FileText className="h-5 w-5" />;
    case 'security':
      return <Shield className="h-5 w-5" />;
    default:
      return <Info className="h-5 w-5" />;
  }
};

const getImpactColor = (impact?: string) => {
  switch (impact) {
    case 'high':
      return 'bg-destructive text-destructive-foreground';
    case 'medium':
      return 'bg-accent text-accent-foreground';
    case 'low':
      return 'bg-muted text-muted-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const getImpactLabel = (impact?: string) => {
  switch (impact) {
    case 'high':
      return 'Alto Impacto';
    case 'medium':
      return 'Médio Impacto';
    case 'low':
      return 'Baixo Impacto';
    default:
      return 'Impacto Desconhecido';
  }
};

export const ActionConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  action
}: ActionConfirmationModalProps) => {
  if (!action) return null;

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            {action.impact === 'high' ? (
              <AlertTriangle className="h-6 w-6 text-destructive" />
            ) : (
              getActionIcon(action.category)
            )}
            <AlertDialogTitle className="flex-1">
              Confirmar Ação
            </AlertDialogTitle>
            <Badge className={getImpactColor(action.impact)}>
              {getImpactLabel(action.impact)}
            </Badge>
          </div>
          
          <AlertDialogDescription className="text-left space-y-3">
            <div>
              <p className="font-medium text-foreground mb-1">
                {action.description}
              </p>
            </div>

            {action.details && action.details.length > 0 && (
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-sm font-medium mb-2">Detalhes da ação:</p>
                <ul className="text-sm space-y-1">
                  {action.details.map((detail, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-muted-foreground">•</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {action.data && Object.keys(action.data).length > 0 && (
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-sm font-medium mb-2">Parâmetros:</p>
                <div className="text-sm space-y-1">
                  {Object.entries(action.data).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-muted-foreground">{key}:</span>
                      <span className="font-mono text-xs bg-background px-2 py-1 rounded">
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {action.impact === 'high' && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <p className="text-sm font-medium">Atenção!</p>
                </div>
                <p className="text-sm text-destructive/80 mt-1">
                  Esta ação pode ter impacto significativo no sistema. Certifique-se de que deseja prosseguir.
                </p>
              </div>
            )}

            <p className="text-sm text-muted-foreground">
              Deseja executar esta ação? Esta operação será registrada nos logs de auditoria.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className={action.impact === 'high' ? 'bg-destructive hover:bg-destructive/90' : ''}
          >
            {action.impact === 'high' ? 'Executar Mesmo Assim' : 'Confirmar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};