import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useShopify } from '@/contexts/ShopifyContext';
import { toast } from 'sonner';

export const useAutoSync = () => {
  const [isAutoSyncing, setIsAutoSyncing] = useState(false);
  const { client, config } = useShopify();

  useEffect(() => {
    const checkAndAutoSync = async () => {
      // Only auto-sync if Shopify is configured
      if (!client || !config) {
        console.log('⏳ Shopify not configured yet, skipping auto-sync');
        return;
      }

      try {
        // Check if we have any categories with valid shopify_collection_id
        const { data: categories, error } = await supabase
          .from('categories')
          .select('*')
          .not('shopify_collection_id', 'is', null);

        if (error) {
          console.error('Error checking categories:', error);
          return;
        }

        // Check if we have any products
        const { data: products, error: productsError } = await supabase
          .from('products')
          .select('id')
          .limit(1);

        if (productsError) {
          console.error('Error checking products:', productsError);
          return;
        }

        // Auto-sync if we have no categories with shopify IDs or no products
        if (!categories || categories.length === 0 || !products || products.length === 0) {
          console.log('🔄 Auto-sync triggered: missing categories or products');
          setIsAutoSyncing(true);
          
          toast.info('Sincronizando dados do Shopify automaticamente...', {
            duration: 3000
          });

          const { data, error: syncError } = await supabase.functions.invoke('sync-shopify-products', {
            body: {}
          });

          if (syncError) {
            console.error('Auto-sync error:', syncError);
            toast.error('Erro na sincronização automática. Verifique a configuração.');
          } else if (data?.success) {
            console.log('✅ Auto-sync completed successfully');
            toast.success(`✅ Sincronização automática concluída! ${data.validProducts} produtos`);
            
            // Trigger categories update event
            window.dispatchEvent(new CustomEvent('categoriesUpdated'));
          }
        } else {
          console.log(`✅ Auto-sync not needed: ${categories.length} categories, ${products.length} products found`);
        }
      } catch (error) {
        console.error('Auto-sync check failed:', error);
      } finally {
        setIsAutoSyncing(false);
      }
    };

    // Only run auto-sync once when Shopify is ready
    let hasRunAutoSync = false;
    
    if (client && config && !hasRunAutoSync) {
      hasRunAutoSync = true;
      // Add a small delay to let everything initialize
      setTimeout(checkAndAutoSync, 2000);
    }
  }, [client, config]);

  return { isAutoSyncing };
};