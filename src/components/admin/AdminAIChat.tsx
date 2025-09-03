import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Send, Bot, User, X, MessageSquare, Loader2 } from 'lucide-react';
import { ActionConfirmationModal } from './ActionConfirmationModal';

interface ChatMessage {
  id: string;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  action?: {
    type: string;
    description: string;
    data: any;
    requiresConfirmation: boolean;
  };
}

interface AdminAIChatProps {
  onClose?: () => void;
}

export const AdminAIChat = ({ onClose }: AdminAIChatProps) => {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Olá! Sou seu assistente administrativo. Posso ajudar você com:\n\n• Sincronização do Shopify\n• Relatórios e métricas\n• Gestão de produtos\n• Configurações da loja\n• Suporte e análises\n\nO que você gostaria de fazer?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<ChatMessage['action'] | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('admin-ai-chat', {
        body: { 
          message: inputValue,
          conversation_history: messages.slice(-5) // Últimas 5 mensagens para contexto
        }
      });

      if (error) throw error;

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: data.response,
        timestamp: new Date(),
        action: data.action
      };

      setMessages(prev => [...prev, aiMessage]);

      // Se a ação requer confirmação, mostrar modal
      if (data.action?.requiresConfirmation) {
        setPendingAction(data.action);
      } else if (data.action) {
        // Executar ação diretamente se não requer confirmação
        await executeAction(data.action);
      }

    } catch (error) {
      console.error('Erro no chat IA:', error);
      toast({
        title: "Erro",
        description: "Não foi possível processar sua mensagem. Tente novamente.",
        variant: "destructive"
      });

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'system',
        content: 'Erro ao processar mensagem. Tente novamente.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmAction = async (action: ChatMessage['action']) => {
    if (!action) return;
    
    setPendingAction(null);
    
    try {
      await executeAction(action);
    } catch (error) {
      console.error('Erro ao executar ação:', error);
      toast({
        title: "Erro",
        description: "Erro ao executar a ação solicitada.",
        variant: "destructive"
      });
    }
  };

  const executeAction = async (action: ChatMessage['action']) => {
    if (!action) return;

    const executingMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'system',
      content: `🔄 Executando: ${action.description}`,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, executingMessage]);

    try {
      const { data, error } = await supabase.functions.invoke('admin-ai-chat', {
        body: { 
          action: action.type,
          data: action.data,
          execute: true
        }
      });

      if (error) throw error;

      const resultMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: data.result || '✅ Ação executada com sucesso!',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, resultMessage]);

      // Log da auditoria
      await supabase.from('security_audit_logs').insert({
        user_id: (await supabase.auth.getUser()).data.user?.id,
        action: `ai_chat_${action.type}`,
        table_name: 'admin_ai_chat',
        record_id: action.type,
        success: true
      });

    } catch (error) {
      console.error('Erro ao executar ação:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'system',
        content: `❌ Erro ao executar: ${action.description}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all duration-300"
        size="icon"
      >
        <MessageSquare className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <>
      <Card className="fixed bottom-6 right-6 z-50 w-96 h-[600px] flex flex-col shadow-2xl border-2">
        <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Assistente IA</CardTitle>
            <Badge variant="secondary" className="text-xs">Admin</Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setIsOpen(false);
              onClose?.();
            }}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.type !== 'user' && (
                    <div className="flex-shrink-0">
                      {message.type === 'ai' ? (
                        <Bot className="h-6 w-6 text-primary" />
                      ) : (
                        <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                          <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div
                    className={`max-w-[280px] rounded-lg p-3 ${
                      message.type === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : message.type === 'ai'
                        ? 'bg-muted'
                        : 'bg-accent text-accent-foreground text-sm'
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-sm">
                      {message.content}
                    </div>
                    <div className="text-xs opacity-70 mt-2">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>

                  {message.type === 'user' && (
                    <div className="flex-shrink-0">
                      <User className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <Bot className="h-6 w-6 text-primary" />
                  <div className="bg-muted rounded-lg p-3 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Processando...</span>
                  </div>
                </div>
              )}
            </div>
            <div ref={messagesEndRef} />
          </ScrollArea>

          <div className="p-4 border-t">
            <div className="flex gap-2">
              <Input
                placeholder="Digite sua mensagem..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !inputValue.trim()}
                size="icon"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ActionConfirmationModal
        isOpen={!!pendingAction}
        onClose={() => setPendingAction(null)}
        onConfirm={() => pendingAction && handleConfirmAction(pendingAction)}
        action={pendingAction}
      />
    </>
  );
};