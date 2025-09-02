import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Lightbulb, 
  ExternalLink, 
  CheckCircle, 
  Clock,
  Shield,
  Key,
  Users,
  FileText
} from 'lucide-react';

interface SecurityRecommendationsProps {
  criticalAlerts: number;
  systemHealth: number;
}

export const SecurityRecommendations = ({ 
  criticalAlerts, 
  systemHealth 
}: SecurityRecommendationsProps) => {
  const recommendations = [
    {
      priority: 'high',
      icon: Key,
      title: 'Ativar Autenticação de Dois Fatores',
      description: 'Adicione uma camada extra de segurança para proteger sua conta de administrador.',
      action: 'Configurar 2FA',
      link: 'https://supabase.com/dashboard/project/lamhepmllhvllfltzxbv/auth/providers',
      completed: false,
      timeEstimate: '5 min',
      benefit: 'Reduz 99% dos riscos de acesso não autorizado'
    },
    {
      priority: 'medium',
      icon: Users,
      title: 'Revisar Permissões de Usuários',
      description: 'Verifique quais usuários têm acesso administrativo ao seu sistema.',
      action: 'Revisar Usuários',
      link: 'https://supabase.com/dashboard/project/lamhepmllhvllfltzxbv/auth/users',
      completed: false,
      timeEstimate: '10 min',
      benefit: 'Garante que apenas pessoas autorizadas tenham acesso'
    },
    {
      priority: 'low',
      icon: FileText,
      title: 'Configurar Alertas por Email',
      description: 'Receba notificações imediatas quando houver problemas de segurança.',
      action: 'Configurar Alertas',
      link: '#',
      completed: false,
      timeEstimate: '15 min',
      benefit: 'Resposta mais rápida a incidentes de segurança'
    },
    {
      priority: 'completed',
      icon: Shield,
      title: 'Criptografia de Dados',
      description: 'Todos os dados sensíveis estão criptografados com padrão militar (AES-256).',
      action: 'Concluído',
      completed: true,
      timeEstimate: '0 min',
      benefit: 'Dados protegidos mesmo em caso de vazamento'
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'medium':
        return 'border-yellow-200 bg-yellow-50';
      case 'low':
        return 'border-blue-200 bg-blue-50';
      case 'completed':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getPriorityBadge = (priority: string, completed: boolean) => {
    if (completed) {
      return <Badge className="bg-green-500 text-white">Concluído</Badge>;
    }
    
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">Alta Prioridade</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-500 text-white">Média Prioridade</Badge>;
      case 'low':
        return <Badge variant="secondary">Baixa Prioridade</Badge>;
      default:
        return <Badge variant="outline">Pendente</Badge>;
    }
  };

  const activeRecommendations = recommendations.filter(r => !r.completed);
  const completedCount = recommendations.filter(r => r.completed).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Recomendações de Segurança
          </CardTitle>
          <Badge variant="outline">
            {completedCount}/{recommendations.length} Concluídas
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {activeRecommendations.filter(r => r.priority === 'high').length}
            </div>
            <div className="text-sm text-muted-foreground">Alta Prioridade</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {activeRecommendations.filter(r => r.priority === 'medium').length}
            </div>
            <div className="text-sm text-muted-foreground">Média Prioridade</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{completedCount}</div>
            <div className="text-sm text-muted-foreground">Concluídas</div>
          </div>
        </div>

        {/* Recommendations List */}
        <div className="space-y-3">
          {recommendations.map((rec, index) => {
            const IconComponent = rec.icon;
            
            return (
              <div 
                key={index} 
                className={`p-4 border rounded-lg ${getPriorityColor(rec.priority)}`}
              >
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <IconComponent className="h-5 w-5" />
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">{rec.title}</h4>
                      {getPriorityBadge(rec.priority, rec.completed)}
                    </div>
                    
                    <p className="text-sm text-muted-foreground">
                      {rec.description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {rec.timeEstimate}
                      </div>
                      <div className="flex-1">
                        <span className="font-medium">Benefício:</span> {rec.benefit}
                      </div>
                    </div>
                    
                    {!rec.completed && (
                      <div className="flex items-center gap-2 pt-2">
                        <Button
                          size="sm"
                          variant={rec.priority === 'high' ? 'default' : 'outline'}
                          onClick={() => {
                            if (rec.link.startsWith('http')) {
                              window.open(rec.link, '_blank');
                            }
                          }}
                        >
                          {rec.action}
                          {rec.link.startsWith('http') && (
                            <ExternalLink className="h-3 w-3 ml-1" />
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  {rec.completed && (
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        {activeRecommendations.length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-blue-600" />
              <div className="flex-1">
                <h4 className="font-medium">Próximo Passo Recomendado</h4>
                <p className="text-sm text-muted-foreground">
                  Comece pela recomendação de alta prioridade para melhorar sua segurança imediatamente.
                </p>
              </div>
              <Button
                onClick={() => {
                  const highPriorityRec = activeRecommendations.find(r => r.priority === 'high');
                  if (highPriorityRec?.link.startsWith('http')) {
                    window.open(highPriorityRec.link, '_blank');
                  }
                }}
              >
                Começar Agora
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};