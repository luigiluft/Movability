import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useAutoSync = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    checkAndAutoSync();
  }, []);

  const checkAndAutoSync = async () => {
    if (hasChecked) return;
    
    try {
      setHasChecked(true);
      
      // Check if we have categories with valid shopify_collection_id
      const { data: categories, error: categoryError } = await supabase
        .from('collections')
        .select('shopify_collection_id')
        .not('shopify_collection_id', 'is', null)
        .limit(1);

      if (categoryError) {
        console.error('Error checking categories:', categoryError);
        return;
      }

      // If no categories with valid shopify_collection_id, trigger auto-sync
      if (!categories || categories.length === 0) {
        console.log('🔄 No valid categories found, triggering auto-sync...');
        await triggerSync();
      } else {
        console.log('✅ Categories already synced, skipping auto-sync');
      }
    } catch (error) {
      console.error('Auto-sync check failed:', error);
    }
  };

  const triggerSync = async () => {
    if (isSyncing) return;
    
    setIsSyncing(true);
    console.log('🚀 Triggering automatic sync...');
    
    try {
      const { data, error } = await supabase.functions.invoke('sync-shopify-products', {
        body: {}
      });

      if (error) {
        console.error('Auto-sync error:', error);
        toast.error('Erro na sincronização automática: ' + error.message);
        return;
      }

      if (data?.success) {
        console.log('✅ Auto-sync completed successfully!');
        toast.success(`🔄 Sincronização automática concluída! ${data.validProducts} produtos e ${data.collectionsCount} collections`);
        
        // Trigger collections updated event
        window.dispatchEvent(new CustomEvent('collectionsUpdated'));
      } else {
        console.error('Auto-sync failed:', data?.error);
        toast.error('Erro na sincronização automática: ' + (data?.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Auto-sync failed:', error);
      toast.error('Falha na sincronização automática. Verifique a configuração do Shopify.');
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    isSyncing,
    triggerSync,
    hasChecked
  };
};