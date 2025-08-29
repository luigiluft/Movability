import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const SyncButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSync = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    toast.info('Iniciando sincronização com Shopify...');

    try {
      const { data, error } = await supabase.functions.invoke('sync-shopify-products', {
        body: {}
      });

      if (error) {
        console.error('Sync error:', error);
        toast.error('Erro na sincronização: ' + error.message);
        return;
      }

      if (data?.success) {
        toast.success(`✅ Sincronizado! ${data.validProducts} produtos e ${data.collectionsCount} collections`);
        // Trigger a custom event to update collections dynamically
        window.dispatchEvent(new CustomEvent('collectionsUpdated'));
      } else {
        toast.error('Erro na sincronização: ' + (data?.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Sync failed:', error);
      toast.error('Falha na sincronização. Verifique a configuração do Shopify.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleSync}
      disabled={isLoading}
      variant="outline"
      size="sm"
      className="h-10 gap-2"
    >
      {isLoading ? (
        <RefreshCw className="w-4 h-4 animate-spin" />
      ) : (
        <RefreshCw className="w-4 h-4" />
      )}
      {isLoading ? 'Sincronizando...' : 'Sincronizar Collections'}
    </Button>
  );
};

export default SyncButton;