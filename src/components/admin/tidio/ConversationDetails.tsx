import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { User, Mail, Phone, MapPin, Clock, Star, MessageSquare } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  author: 'visitor' | 'agent' | 'system';
  timestamp: string;
  type: 'visitor' | 'agent' | 'system';
}

interface ConversationDetailsProps {
  conversation: {
    id: string;
    tidio_conversation_id: string;
    visitor_name: string;
    visitor_email: string;
    visitor_phone: string;
    status: string;
    agent_name: string;
    agent_email: string;
    created_at: string;
    updated_at: string;
    last_message_at: string;
    rating: number | null;
    messages: Message[];
    tags: string[];
    custom_properties: any;
  };
  onStatusUpdate: (newStatus: string) => void;
}

export function ConversationDetails({ conversation, onStatusUpdate }: ConversationDetailsProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { variant: 'default' as const, label: 'Ativa' },
      waiting: { variant: 'secondary' as const, label: 'Aguardando' },
      resolved: { variant: 'outline' as const, label: 'Resolvida' },
      closed: { variant: 'destructive' as const, label: 'Fechada' },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getRatingStars = (rating: number | null) => {
    if (!rating) return <span className="text-muted-foreground">Não avaliado</span>;
    return (
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${i < rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
          />
        ))}
        <span className="ml-2">{rating}/5</span>
      </div>
    );
  };

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'visitor': return 'bg-blue-50 border-blue-200';
      case 'agent': return 'bg-green-50 border-green-200';
      case 'system': return 'bg-gray-50 border-gray-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header com informações básicas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Informações do Cliente */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informações do Cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback>
                  {conversation.visitor_name?.charAt(0)?.toUpperCase() || '?'}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">
                  {conversation.visitor_name || 'Visitante Anônimo'}
                </p>
                <p className="text-sm text-muted-foreground">
                  ID: {conversation.tidio_conversation_id}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {conversation.visitor_email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{conversation.visitor_email}</span>
                </div>
              )}
              
              {conversation.visitor_phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{conversation.visitor_phone}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Iniciada em {formatDate(conversation.created_at)}</span>
              </div>
            </div>

            {conversation.tags && conversation.tags.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Tags:</p>
                <div className="flex flex-wrap gap-1">
                  {conversation.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status e Agente */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Status da Conversa
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Status atual:</span>
              {getStatusBadge(conversation.status)}
            </div>

            <div>
              <label className="text-sm font-medium">Alterar status:</label>
              <Select onValueChange={onStatusUpdate} defaultValue={conversation.status}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativa</SelectItem>
                  <SelectItem value="waiting">Aguardando</SelectItem>
                  <SelectItem value="resolved">Resolvida</SelectItem>
                  <SelectItem value="closed">Fechada</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div>
              <p className="text-sm font-medium mb-2">Agente responsável:</p>
              <p className="text-sm">{conversation.agent_name || 'Não atribuído'}</p>
              {conversation.agent_email && (
                <p className="text-xs text-muted-foreground">{conversation.agent_email}</p>
              )}
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Última atividade:</p>
              <p className="text-sm text-muted-foreground">
                {conversation.last_message_at 
                  ? formatDate(conversation.last_message_at)
                  : formatDate(conversation.updated_at)
                }
              </p>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Avaliação do cliente:</p>
              {getRatingStars(conversation.rating)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Histórico de mensagens */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico da Conversa</CardTitle>
        </CardHeader>
        <CardContent>
          {conversation.messages && conversation.messages.length > 0 ? (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {conversation.messages.map((message, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border ${getMessageTypeColor(message.type)}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">
                      {message.type === 'visitor' ? conversation.visitor_name || 'Cliente' : 
                       message.type === 'agent' ? message.author || 'Agente' : 'Sistema'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(message.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm">{message.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Nenhuma mensagem disponível. O histórico será sincronizado automaticamente 
                quando a API do Tidio estiver configurada.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Propriedades customizadas */}
      {conversation.custom_properties && Object.keys(conversation.custom_properties).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Informações Adicionais</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(conversation.custom_properties).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-sm font-medium capitalize">
                    {key.replace(/_/g, ' ')}:
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {String(value)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}