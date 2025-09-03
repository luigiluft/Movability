import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Send, Bot, User, X, MessageSquare, Loader2, Zap, BarChart3, RefreshCw, Settings, HelpCircle, ArrowDown, ScrollText } from 'lucide-react';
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
      content: '👋 **Assistente IA Administrativo**\n\nOlá! Estou aqui para ajudar com:\n\n🔄 **Sincronização do Shopify**\n📊 **Relatórios e métricas**\n🛍️ **Gestão de produtos**\n⚙️ **Configurações da loja**\n📞 **Suporte e análises**\n\n**Use os botões rápidos abaixo ou digite sua pergunta!**\n\n*Se houver problemas com a IA, os botões de ação rápida sempre funcionarão.*',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<ChatMessage['action'] | null>(null);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [isConfirmationMode, setIsConfirmationMode] = useState(false);
  const [pendingQuery, setPendingQuery] = useState<string>('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [aiAvailable, setAiAvailable] = useState(true);
  const [lastError, setLastError] = useState<string | null>(null);
  const [directMode, setDirectMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    console.log('scrollToBottom called');
    if (scrollAreaRef.current && messagesEndRef.current) {
      console.log('Both refs found, attempting scroll');
      
      // Direct scroll on the container
      const scrollContainer = scrollAreaRef.current;
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
      
      console.log('Scroll applied:', {
        scrollTop: scrollContainer.scrollTop,
        scrollHeight: scrollContainer.scrollHeight,
        clientHeight: scrollContainer.clientHeight
      });
      
      // Backup method
      setTimeout(() => {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  }, []);

  useEffect(() => {
    if (autoScroll) {
      scrollToBottom();
    }
  }, [messages, scrollToBottom, autoScroll]);

  // Additional effect to handle scroll after loading states change
  useEffect(() => {
    if (!isLoading && autoScroll) {
      setTimeout(scrollToBottom, 100);
    }
  }, [isLoading, scrollToBottom, autoScroll]);

  // Monitor scroll position to show/hide scroll button
  useEffect(() => {
    const scrollContainer = scrollAreaRef.current;
    
    console.log('Setting up scroll listener, container:', scrollContainer);
    
    const handleScroll = () => {
      if (scrollContainer) {
        const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
        console.log('Scroll event:', { scrollTop, scrollHeight, clientHeight, isNearBottom });
        setShowScrollButton(!isNearBottom);
        
        // Auto-enable scroll when user scrolls to bottom
        if (isNearBottom && !autoScroll) {
          setAutoScroll(true);
        }
        
        // Disable auto-scroll when user manually scrolls up
        if (!isNearBottom && autoScroll) {
          console.log('Disabling auto-scroll due to manual scroll');
          setAutoScroll(false);
        }
      }
    };

    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);
      console.log('Scroll listener added');
      return () => {
        scrollContainer.removeEventListener('scroll', handleScroll);
        console.log('Scroll listener removed');
      };
    }
  }, [autoScroll]);

  const directActions = [
    { 
      id: 'sync', 
      label: 'Sincronizar', 
      icon: RefreshCw, 
      description: 'Sincronizar produtos do Shopify',
      action: 'sync_shopify_products',
      data: { force_update: false },
      requiresConfirmation: true
    },
    { 
      id: 'status', 
      label: 'Status Sistema', 
      icon: Zap, 
      description: 'Verificar status das integrações',
      action: 'get_system_status',
      data: { check_integrations: true },
      requiresConfirmation: false
    },
    { 
      id: 'report', 
      label: 'Relatório 7d', 
      icon: BarChart3, 
      description: 'Relatório de vendas dos últimos 7 dias',
      action: 'get_sales_report',
      data: { period: '7d', format: 'summary' },
      requiresConfirmation: false
    }
  ];

  const quickActions = [
    { id: 'sync', label: 'Sincronizar', icon: RefreshCw, prompt: 'Sincronizar produtos do Shopify', isAction: true, direct: true },
    { id: 'report', label: 'Relatórios', icon: BarChart3, prompt: 'Gerar relatório de vendas dos últimos 7 dias', isAction: false, direct: false },
    { id: 'status', label: 'Status', icon: Zap, prompt: 'Verificar status do sistema e integrações', isAction: false, direct: false },
    { id: 'config', label: 'Config', icon: Settings, prompt: 'Ajustar configurações da loja', isAction: true, direct: false },
    { id: 'help', label: 'Ajuda', icon: HelpCircle, prompt: 'Mostrar comandos disponíveis', isAction: false, direct: false },
  ];

  const isActionPrompt = (prompt: string): boolean => {
    const actionKeywords = ['sincronizar', 'configurar', 'alterar', 'atualizar', 'executar', 'criar', 'deletar', 'remover'];
    return actionKeywords.some(keyword => prompt.toLowerCase().includes(keyword));
  };

  const processMessage = async (messageToSend: string, isAction: boolean) => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('admin-ai-chat', {
        body: { 
          message: messageToSend,
          conversation_history: messages.slice(-5),
          is_action: isAction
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

      if (data.action?.requiresConfirmation) {
        setPendingAction(data.action);
      } else if (data.action) {
        await executeAction(data.action);
      }

    } catch (error) {
      console.error('Erro no processMessage:', error);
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

  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || inputValue.trim();
    if (!messageToSend || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: messageToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Verificar se é uma ação que precisa de confirmação
    if (isActionPrompt(messageToSend) && !isConfirmationMode) {
      setIsLoading(false);
      setIsConfirmationMode(true);
      setPendingQuery(messageToSend);
      
      const confirmationMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: `🤔 **Confirmação necessária**\n\nEntendi que você quer: "${messageToSend}"\n\nIsso parece ser uma **AÇÃO** que vai fazer alterações no sistema. Confirma que é isso mesmo? Ou é apenas uma **CONSULTA** para ver informações?\n\n• ✅ **Ação**: Vai executar/alterar algo no sistema\n• 📊 **Consulta**: Só quer ver informações/dados`,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, confirmationMessage]);
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('admin-ai-chat', {
        body: { 
          message: messageToSend,
          conversation_history: messages.slice(-5), // Últimas 5 mensagens para contexto
          is_action: false // Por padrão é consulta
        }
      });

      if (error) throw error;

      // Detectar se IA não está disponível
      if (data.ai_available === false) {
        setAiAvailable(false);
        setDirectMode(true);
      }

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
      
      setAiAvailable(false);
      setDirectMode(true);
      
      toast({
        title: "IA Indisponível",
        description: "Use os botões de ação direta abaixo.",
        variant: "destructive"
      });

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'system',
        content: '🚨 **IA Indisponível - Modo Manual Ativado**\n\nUse os botões de **Ação Direta** abaixo para executar funções administrativas sem depender da IA.',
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
      
      // Extrair mensagem de erro mais específica
      let errorMessage = `❌ Erro ao executar: ${action.description}`;
      
      if (error instanceof Error) {
        // Tentar extrair erro específico da sincronização do Shopify
        if (error.message.includes('Edge Function returned a non-2xx status code')) {
          errorMessage = `❌ Erro na sincronização do Shopify. Verifique as configurações e tente novamente.`;
        } else if (error.message.includes('violates row-level security policy')) {
          errorMessage = `❌ Erro de permissão no banco de dados. Verifique as configurações de acesso.`;
        } else {
          errorMessage = `❌ ${action.description} falhou: ${error.message}`;
        }
      }
      
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'system',
        content: errorMessage,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleDirectAction = async (action: any) => {
    setPendingAction({
      type: action.action,
      description: action.description,
      data: action.data,
      requiresConfirmation: action.requiresConfirmation
    });
  };

  const handleQuickAction = async (actionId: string, prompt: string, isAction?: boolean, isDirect?: boolean) => {
    // Se está em modo direto ou IA indisponível, usar ações diretas
    if (directMode || !aiAvailable) {
      const directAction = directActions.find(action => action.id === actionId);
      if (directAction) {
        await handleDirectAction(directAction);
        return;
      }
    }
    
    // Para ações diretas (como sync), executar imediatamente sem IA
    if (isDirect && isAction) {
      try {
        const action = {
          type: actionId === 'sync' ? 'sync_shopify_products' : actionId,
          description: prompt,
          data: actionId === 'sync' ? { force_update: false } : {},
          requiresConfirmation: true
        };
        
        setPendingAction(action);
      } catch (error) {
        console.error('Erro na ação direta:', error);
        toast({
          title: "Erro",
          description: "Erro ao preparar a ação. Tente novamente.",
          variant: "destructive"
        });
      }
      return;
    }
    
    if (isAction) {
      // Para ações diretas, mostrar confirmação
      setIsConfirmationMode(true);
      setPendingQuery(prompt);
      
      const confirmationMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'ai',
        content: `🤔 **Ação Solicitada**\n\n"${prompt}"\n\nEssa ação vai fazer alterações no sistema. Confirma que deseja prosseguir?\n\n• ✅ **Executar**: Fazer a alteração\n• 📊 **Só Consultar**: Ver informações apenas`,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, confirmationMessage]);
    } else {
      // Para consultas, executar diretamente
      handleSendMessage(prompt);
    }
  };

  const handleConfirmExecution = async () => {
    if (!pendingQuery) return;
    
    setIsConfirmationMode(false);
    const query = pendingQuery;
    setPendingQuery('');
    
    // Adicionar mensagem do usuário confirmando
    const confirmMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user', 
      content: `✅ Confirmo: ${query}`,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, confirmMessage]);
    
    // Executar a ação
    await processMessage(query, true);
  };

  const handleConsultOnly = async () => {
    if (!pendingQuery) return;
    
    setIsConfirmationMode(false);
    const query = pendingQuery;
    setPendingQuery('');
    
    // Adicionar mensagem do usuário indicando consulta
    const consultMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: `📊 Consulta: ${query}`,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, consultMessage]);
    
    // Processar como consulta
    await processMessage(query, false);
  };

  const handleScrollToBottom = () => {
    setAutoScroll(true);
    scrollToBottom();
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
        size="icon"
      >
        <MessageSquare className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <>
      <Card className="fixed bottom-6 right-6 z-50 w-96 h-[600px] shadow-2xl border-2 animate-scale-in backdrop-blur-sm bg-background/95">
        {/* Header fixo */}
        <CardHeader className="flex-shrink-0 flex flex-row items-center justify-between p-4 border-b bg-gradient-to-r from-background to-accent/20">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Bot className="h-5 w-5 text-primary" />
              <div className={`absolute -top-1 -right-1 w-2 h-2 rounded-full animate-pulse ${
                directMode ? 'bg-orange-500' : aiAvailable ? 'bg-green-500' : 'bg-gray-400'
              }`} />
            </div>
            <CardTitle className="text-lg">Assistente IA</CardTitle>
            {directMode && <Badge variant="destructive" className="text-xs">Modo Manual</Badge>}
            {!directMode && aiAvailable && <Badge variant="default" className="text-xs bg-green-600">Online</Badge>}
            {!directMode && !aiAvailable && <Badge variant="secondary" className="text-xs">Offline</Badge>}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAutoScroll(!autoScroll)}
              className={`h-8 w-8 transition-colors ${autoScroll ? 'text-primary' : 'text-muted-foreground'}`}
              title={autoScroll ? 'Desativar scroll automático' : 'Ativar scroll automático'}
            >
              <ScrollText className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setIsOpen(false);
                onClose?.();
              }}
              className="h-8 w-8 hover:bg-accent/50 transition-colors"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        {/* Área de mensagens com altura calculada */}
        <div className="flex-1 flex flex-col min-h-0 relative">
          <div 
            className="flex-1 overflow-y-auto p-4 scroll-smooth"
            ref={scrollAreaRef}
            style={{ maxHeight: 'calc(600px - 80px - 80px)' }} // 600px total - header (80px) - footer (80px)
          >
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className={`flex gap-3 animate-fade-in ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {message.type !== 'user' && (
                    <div className="flex-shrink-0">
                      {message.type === 'ai' ? (
                        <div className="relative">
                          <Bot className="h-6 w-6 text-primary" />
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary/20 rounded-full animate-ping" />
                        </div>
                      ) : (
                        <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                          <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="flex flex-col max-w-[280px]">
                    <div
                      className={`rounded-lg p-3 transition-all duration-300 hover:scale-[1.02] ${
                        message.type === 'user'
                          ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md'
                          : message.type === 'ai'
                          ? 'bg-gradient-to-r from-muted to-accent/20 shadow-sm'
                          : 'bg-accent text-accent-foreground text-sm'
                      }`}
                    >
                      <div className="whitespace-pre-wrap text-sm break-words">
                        {message.content}
                      </div>
                      <div className="text-xs opacity-70 mt-2">
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                    </div>

                    {/* Action buttons for AI messages with actions */}
                    {message.type === 'ai' && message.action && (
                      <div className="mt-2 flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleConfirmAction(message.action)}
                          className="h-8 text-xs hover:bg-primary/10 transition-colors"
                        >
                          ✅ Confirmar
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {/* dismiss action */}}
                          className="h-8 text-xs hover:bg-destructive/10 transition-colors"
                        >
                          ❌ Cancelar
                        </Button>
                      </div>
                    )}
                  </div>

                  {message.type === 'user' && (
                    <div className="flex-shrink-0">
                      <User className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-3 justify-start animate-fade-in">
                  <div className="relative">
                    <Bot className="h-6 w-6 text-primary" />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary rounded-full animate-bounce" />
                  </div>
                  <div className="bg-gradient-to-r from-muted to-accent/20 rounded-lg p-3 flex items-center gap-2 shadow-sm">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-sm text-muted-foreground ml-1">Pensando...</span>
                  </div>
                </div>
              )}
              
              {/* Quick Actions - sempre visível */}
              {!isLoading && (
                <div className="mt-4 animate-fade-in">
                  <div className="text-xs text-muted-foreground mb-2 font-medium">Ações Rápidas:</div>
                  <div className="grid grid-cols-2 gap-2">
                    {quickActions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <Button
                          key={action.id}
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickAction(action.id, action.prompt, action.isAction, action.direct)}
                          className={`h-10 text-xs flex items-center gap-2 transition-all duration-200 hover:scale-[1.02] ${
                            action.isAction 
                              ? 'hover:bg-orange-100 border-orange-200 text-orange-700' 
                              : 'hover:bg-primary/10'
                          }`}
                        >
                          <Icon className="h-3 w-3" />
                          {action.label}
                          {action.isAction && <span className="ml-1 text-xs">⚠️</span>}
                        </Button>
                      );
                    })}
                  </div>

                  {/* Botões de Confirmação */}
                  {isConfirmationMode && (
                    <div className="mt-3 flex gap-2 p-2 bg-accent/20 rounded-lg border">
                      <Button
                        size="sm"
                        onClick={handleConfirmExecution}
                        className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                      >
                        ✅ Executar Ação
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleConsultOnly}
                        className="flex-1"
                      >
                        📊 Só Consultar
                      </Button>
                    </div>
                  )}
                  
                  {/* Ações Diretas para modo manual */}
                  {(directMode || !aiAvailable) && (
                    <div className="mt-3">
                      <div className="text-xs text-muted-foreground mb-2 font-medium">🛠️ Ações Diretas (Sem IA):</div>
                      <div className="grid grid-cols-1 gap-2">
                        {directActions.map((action) => {
                          const Icon = action.icon;
                          return (
                            <Button
                              key={action.id}
                              variant="default"
                              size="sm"
                              onClick={() => handleDirectAction(action)}
                              className={`h-10 text-xs flex items-center justify-between transition-all duration-200 hover:scale-[1.02] ${
                                action.requiresConfirmation 
                                  ? 'bg-orange-500 hover:bg-orange-600 text-white' 
                                  : 'bg-green-500 hover:bg-green-600 text-white'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <Icon className="h-3 w-3" />
                                {action.label}
                              </div>
                              {action.requiresConfirmation ? '⚠️' : '✓'}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            {/* Scroll anchor */}
            <div ref={messagesEndRef} className="h-1 w-full" />
          </div>

          {/* Scroll to bottom button */}
          {showScrollButton && (
            <Button
              onClick={handleScrollToBottom}
              size="icon"
              variant="secondary"
              className="absolute bottom-20 right-4 h-10 w-10 rounded-full shadow-lg animate-fade-in hover:scale-105 transition-all duration-200 z-10"
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
          )}

          {/* Footer fixo com input */}
          <div className="flex-shrink-0 p-4 border-t bg-gradient-to-r from-background to-accent/10">
            <div className="flex gap-2">
              <Input
                placeholder="Digite sua mensagem..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                className="flex-1 border-primary/20 focus:border-primary transition-colors"
              />
              <Button
                onClick={() => handleSendMessage()}
                disabled={isLoading || !inputValue.trim()}
                size="icon"
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all duration-200 hover:scale-105"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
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