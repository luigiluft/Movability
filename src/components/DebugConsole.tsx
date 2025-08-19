import { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, CheckCircle, Clock, Trash2 } from 'lucide-react';

interface LogEntry {
  id: string;
  timestamp: Date;
  type: 'info' | 'error' | 'warning' | 'success';
  message: string;
  details?: any;
}

interface NetworkRequest {
  id: string;
  timestamp: Date;
  url: string;
  method: string;
  status?: number;
  responseTime?: number;
  error?: string;
}

export const DebugConsole = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [networkRequests, setNetworkRequests] = useState<NetworkRequest[]>([]);
  const [isCapturing, setIsCapturing] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const addLog = (type: LogEntry['type'], message: string, details?: any) => {
    const newLog: LogEntry = {
      id: Date.now().toString(),
      timestamp: new Date(),
      type,
      message,
      details
    };
    setLogs(prev => [...prev.slice(-99), newLog]); // Keep only last 100 logs
  };

  const addNetworkRequest = (request: Omit<NetworkRequest, 'id'>) => {
    const newRequest: NetworkRequest = {
      ...request,
      id: Date.now().toString()
    };
    setNetworkRequests(prev => [...prev.slice(-49), newRequest]); // Keep only last 50 requests
  };

  useEffect(() => {
    if (!isCapturing) return;

    // Add initial log to show debug console is working
    addLog('success', '🚀 Console de debug ativado - capturando logs...');

    // Capture all console methods
    const originalConsole = {
      log: console.log,
      error: console.error,
      warn: console.warn,
      info: console.info,
      debug: console.debug,
      table: console.table,
      group: console.group,
      groupEnd: console.groupEnd
    };

    console.log = (...args) => {
      originalConsole.log(...args);
      addLog('info', formatLogMessage(args));
    };

    console.error = (...args) => {
      originalConsole.error(...args);
      addLog('error', formatLogMessage(args));
    };

    console.warn = (...args) => {
      originalConsole.warn(...args);
      addLog('warning', formatLogMessage(args));
    };

    console.info = (...args) => {
      originalConsole.info(...args);
      addLog('info', formatLogMessage(args));
    };

    console.debug = (...args) => {
      originalConsole.debug(...args);
      addLog('info', `[DEBUG] ${formatLogMessage(args)}`);
    };

    // Capture window errors
    const handleError = (event: ErrorEvent) => {
      addLog('error', `Erro JS: ${event.message} (${event.filename}:${event.lineno})`);
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      addLog('error', `Promise rejeitada: ${event.reason}`);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    // Improved network capture with filtering
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const startTime = Date.now();
      const url = typeof args[0] === 'string' ? args[0] : args[0] instanceof Request ? args[0].url : args[0].toString();
      const method = args[1]?.method || 'GET';
      
      // Filter out irrelevant requests
      const isRelevant = url.includes('supabase') || 
                        url.includes('shopify') || 
                        url.includes('api') ||
                        !url.startsWith('chrome-extension') &&
                        !url.includes('_next') &&
                        !url.includes('hot-reload');

      if (isRelevant) {
        addLog('info', `🌐 ${method} ${url.split('?')[0]}`);
      }
      
      const requestData: Omit<NetworkRequest, 'id'> = {
        timestamp: new Date(),
        url: url.split('?')[0], // Remove query params for cleaner display
        method
      };

      try {
        const response = await originalFetch(...args);
        const endTime = Date.now();
        const responseTime = endTime - startTime;
        
        if (isRelevant) {
          addNetworkRequest({
            ...requestData,
            status: response.status,
            responseTime
          });

          // Log response status
          const statusType = response.status >= 400 ? 'error' : 
                           response.status >= 300 ? 'warning' : 'success';
          addLog(statusType, `📡 ${response.status} ${method} ${requestData.url} (${responseTime}ms)`);
        }
        
        return response;
      } catch (error) {
        if (isRelevant) {
          const errorMsg = error instanceof Error ? error.message : 'Network error';
          addNetworkRequest({
            ...requestData,
            error: errorMsg
          });
          addLog('error', `❌ ${method} ${requestData.url} - ${errorMsg}`);
        }
        throw error;
      }
    };

    return () => {
      // Restore original functions
      console.log = originalConsole.log;
      console.error = originalConsole.error;
      console.warn = originalConsole.warn;
      console.info = originalConsole.info;
      console.debug = originalConsole.debug;
      window.fetch = originalFetch;
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [isCapturing]);

  // Helper function to format log messages
  const formatLogMessage = (args: any[]) => {
    return args.map(arg => {
      if (typeof arg === 'object' && arg !== null) {
        try {
          return JSON.stringify(arg, null, 2);
        } catch {
          return String(arg);
        }
      }
      return String(arg);
    }).join(' ');
  };

  useEffect(() => {
    // Auto-scroll to bottom when new logs arrive
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [logs, networkRequests]);

  const clearLogs = () => setLogs([]);
  const clearNetworkRequests = () => setNetworkRequests([]);

  const getLogIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'error': return <AlertCircle className="h-4 w-4 text-destructive" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-accent" />;
      case 'success': return <CheckCircle className="h-4 w-4 text-primary" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status?: number) => {
    if (!status) return 'destructive';
    if (status >= 200 && status < 300) return 'default';
    if (status >= 400) return 'destructive';
    return 'secondary';
  };

  return (
    <Card className="mt-6">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>Console de Debug</CardTitle>
        <div className="flex items-center gap-2">
          <Badge variant={isCapturing ? 'default' : 'secondary'}>
            {isCapturing ? 'Capturando' : 'Pausado'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCapturing(!isCapturing)}
          >
            {isCapturing ? 'Pausar' : 'Iniciar'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="logs" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="logs">
              Logs ({logs.length})
            </TabsTrigger>
            <TabsTrigger value="network">
              Rede ({networkRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="logs" className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-medium">Console Logs</h3>
              <Button variant="outline" size="sm" onClick={clearLogs}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <ScrollArea className="h-64 w-full border rounded-md p-2" ref={scrollAreaRef}>
              {logs.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhum log capturado ainda...</p>
              ) : (
                <div className="space-y-1">
                  {logs.map((log) => (
                    <div key={log.id} className="flex items-start gap-2 text-sm">
                      {getLogIcon(log.type)}
                      <span className="text-muted-foreground text-xs min-w-16">
                        {log.timestamp.toLocaleTimeString()}
                      </span>
                      <span className="flex-1">{log.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="network" className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-medium">Requisições de Rede</h3>
              <Button variant="outline" size="sm" onClick={clearNetworkRequests}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <ScrollArea className="h-64 w-full border rounded-md p-2">
              {networkRequests.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhuma requisição capturada ainda...</p>
              ) : (
                <div className="space-y-2">
                  {networkRequests.map((request) => (
                    <div key={request.id} className="border rounded p-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {request.method}
                        </Badge>
                        {request.status && (
                          <Badge variant={getStatusColor(request.status)} className="text-xs">
                            {request.status}
                          </Badge>
                        )}
                        {request.responseTime && (
                          <span className="text-muted-foreground text-xs">
                            {request.responseTime}ms
                          </span>
                        )}
                        <span className="text-muted-foreground text-xs">
                          {request.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="mt-1 text-xs truncate">{request.url}</p>
                      {request.error && (
                        <p className="mt-1 text-xs text-destructive">{request.error}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};