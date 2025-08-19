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
      
      toast.success(`Sincronização concluída! ${data.validProducts || 0} produtos atualizados.`);
      
      // Reload the page to show updated data
      setTimeout(() => {
        window.location.reload();
      }, 2000);
      
    } catch (error) {
      console.error('❌ Sync failed:', error);
      toast.error(`Erro na sincronização: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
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