import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const QuickSyncButton = () => {
  const { toast } = useToast();
  const [syncing, setSyncing] = useState(false);

  const performQuickSync = async () => {
    setSyncing(true);
    
    try {
      toast({
        title: 'Iniciando sincronização completa',
        description: 'Sincronizando todas as collections do Shopify...'
      });

      const { data, error } = await supabase.functions.invoke('sync-shopify-products', {
        body: { fullSync: true }
      });

      if (error) {
        console.error('Sync error:', error);
        throw error;
      }

      if (data?.success) {
        toast({
          title: 'Collections sincronizadas! ✅',
          description: `${data.validProducts || 0} produtos e ${data.collectionsCount || 0} collections atualizadas`
        });
        
        // Recarregar a página para ver os novos dados
        setTimeout(() => window.location.reload(), 2000);
        
      } else {
        throw new Error(data?.error || 'Falha na sincronização');
      }
      
    } catch (error) {
      console.error('Sync failed:', error);
      toast({
        title: 'Erro na sincronização',
        description: error instanceof Error ? error.message : 'Falha na sincronização',
        variant: 'destructive'
      });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Button
        onClick={performQuickSync}
        disabled={syncing}
        size="lg"
        className="shadow-lg bg-primary hover:bg-primary/90"
      >
        {syncing ? (
          <RefreshCw className="h-4 w-4 animate-spin mr-2" />
        ) : (
          <RefreshCw className="h-4 w-4 mr-2" />
        )}
        {syncing ? 'Sincronizando...' : 'Sincronizar Collections'}
      </Button>
    </div>
  );
};