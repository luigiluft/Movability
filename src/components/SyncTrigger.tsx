import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2, Download } from 'lucide-react';

export const SyncTrigger = () => {
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    console.log('🚀 Triggering manual Shopify sync...');
    
    try {
      // Call the edge function directly
      const { data, error } = await supabase.functions.invoke('sync-shopify-products', {
        body: {}
      });

      if (error) {
        console.error('❌ Sync error:', error);
        throw new Error(error.message);
      }

      console.log('✅ Sync response:', data);
      
      if (data.success) {
        toast.success(
          `🎉 Sincronização concluída!\n` +
          `📦 ${data.validProducts || 0} produtos atualizados\n` +
          `📂 ${data.collectionsCount || 0} categorias criadas\n` +
          `💰 Preços e dados sincronizados!`,
          { duration: 5000 }
        );
        
        // Trigger a custom event to update categories dynamically
        window.dispatchEvent(new CustomEvent('categoriesUpdated'));
      } else {
        throw new Error(data.error || 'Erro desconhecido na sincronização');
      }
      
    } catch (error) {
      console.error('❌ Sync failed:', error);
      toast.error(
        `❌ Erro na sincronização: ${error instanceof Error ? error.message : 'Erro desconhecido'}\n` +
        `💡 Verifique a configuração do Shopify e tente novamente.`,
        { duration: 8000 }
      );
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5" />
          Sincronização Manual
        </CardTitle>
        <CardDescription>
          Force a sincronização dos produtos do Shopify para corrigir preços e informações faltantes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button 
          onClick={handleSync} 
          disabled={syncing}
          className="w-full"
        >
          {syncing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sincronizando...
            </>
          ) : (
            'Sincronizar Agora'
          )}
        </Button>
      </CardContent>
    </Card>
  );
};