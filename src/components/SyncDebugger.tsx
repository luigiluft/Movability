import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const SyncDebugger = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);

  const handleSync = async () => {
    setIsLoading(true);
    setSyncResult(null);
    toast.info('🔍 Iniciando sync debug para Seminovas...');

    try {
      const { data, error } = await supabase.functions.invoke('sync-shopify-products', {
        body: { debug: true }
      });

      if (error) {
        console.error('Sync error:', error);
        toast.error('Erro no sync: ' + error.message);
        setSyncResult({ error: error.message });
        return;
      }

      console.log('Sync result:', data);
      setSyncResult(data);
      
      if (data?.success) {
        toast.success(`✅ Sync concluído! ${data.validProducts} produtos, ${data.collectionsCount} coleções, ${data.relationshipsCount} relacionamentos`);
      } else {
        toast.error('Erro no sync: ' + (data?.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Sync failed:', error);
      toast.error('Falha no sync: ' + (error as Error).message);
      setSyncResult({ error: (error as Error).message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6 max-w-2xl mx-auto my-8">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2">Sync Debugger - Seminovas</h3>
          <p className="text-muted-foreground text-sm mb-4">
            Execute o sync manualmente para debugar a coleção Seminovas
          </p>
        </div>

        <Button
          onClick={handleSync}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Sincronizando...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Executar Sync Debug
            </>
          )}
        </Button>

        {syncResult && (
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <h4 className="font-medium mb-2">Resultado:</h4>
            <pre className="text-sm overflow-x-auto">
              {JSON.stringify(syncResult, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </Card>
  );
};

export default SyncDebugger;