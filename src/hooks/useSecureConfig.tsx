import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ShopifyConfig {
  store_url: string;
  storefront_access_token: string;
  store_name?: string;
  currency?: string;
  domain?: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  is_encrypted?: boolean;
}

export const useSecureConfig = () => {
  const [loading, setLoading] = useState(false);

  const saveSecureConfig = useCallback(async (config: ShopifyConfig) => {
    setLoading(true);

    try {
      console.log('🔐 Saving configuration with encryption...');

      // Use the secure edge function to encrypt and save config
      const { data, error } = await supabase.functions.invoke('encrypt-shopify-config', {
        body: config
      });

      if (error) {
        throw error;
      }

      if (!data?.success) {
        throw new Error(data?.error || 'Failed to save secure configuration');
      }

      console.log('✅ Secure configuration saved successfully');
      
      toast.success('Configuração salva com segurança!', {
        description: 'Os dados sensíveis foram criptografados.'
      });

      return { success: true, data: data.data };

    } catch (error) {
      console.error('❌ Error saving secure config:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      toast.error('Erro ao salvar configuração segura', {
        description: errorMessage
      });

      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  const getDecryptedConfig = useCallback(async () => {
    try {
      console.log('🔓 Loading configuration...');

      // First get the config
      const { data: config, error: configError } = await supabase
        .from('shopify_config')
        .select('*')
        .single();

      if (configError || !config) {
        throw new Error('Configuration not found');
      }

      // If encrypted, decrypt the token
      if (config.is_encrypted && config.storefront_access_token_encrypted) {
        try {
          const { data: decryptedToken, error: decryptError } = await supabase
            .rpc('decrypt_sensitive_data', { 
              encrypted_data: config.storefront_access_token_encrypted 
            });

          if (decryptError) {
            console.warn('Failed to decrypt token, using original:', decryptError);
            // Fallback to original token if decryption fails
          } else {
            config.storefront_access_token = decryptedToken;
          }
        } catch (decryptError) {
          console.warn('Decryption error, using original token:', decryptError);
          // Continue with original token
        }
      }

      return { success: true, data: config };

    } catch (error) {
      console.error('❌ Error loading config:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      toast.error('Erro ao carregar configuração', {
        description: errorMessage
      });

      return { success: false, error: errorMessage };
    }
  }, []);

  const testSecureConnection = useCallback(async (config: ShopifyConfig) => {
    try {
      console.log('🧪 Testing secure connection...');

      // Import Shopify client dynamically
      const { createShopifyClient } = await import('@/lib/shopify');
      
      const testClient = createShopifyClient({
        domain: config.store_url,
        storefrontAccessToken: config.storefront_access_token,
      });

      // Test basic shop info
      const shop = await testClient.shop.fetchInfo();
      console.log('✅ Shop info:', shop.name);
      
      // Test product fetch
      const products = await testClient.product.fetchAll(5);
      console.log('✅ Products found:', products.length);
      
      return { 
        success: true, 
        message: `Conectado à ${shop.name} com ${products.length} produtos` 
      };
      
    } catch (error) {
      console.error('❌ Connection test failed:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Erro de conexão' 
      };
    }
  }, []);

  return {
    saveSecureConfig,
    getDecryptedConfig,
    testSecureConnection,
    loading
  };
};