import React, { createContext, useContext, useEffect, useState } from 'react';
import { createShopifyClient } from '@/lib/shopify';
import { supabase } from '@/integrations/supabase/client';
import type { ShopifyBuy } from 'shopify-buy';

interface ShopifyContextType {
  client: ShopifyBuy.Client | null;
  config: any | null;
  loading: boolean;
  cart: ShopifyBuy.Cart | null;
  addToCart: (variantId: string, quantity?: number) => Promise<void>;
  removeFromCart: (lineItemId: string) => Promise<void>;
  updateCartItem: (lineItemId: string, quantity: number) => Promise<void>;
  checkout: () => void;
  cartCount: number;
  reloadConfig: () => Promise<void>;
  testConnection: () => Promise<boolean>;
}

const ShopifyContext = createContext<ShopifyContextType | undefined>(undefined);

export const useShopify = () => {
  const context = useContext(ShopifyContext);
  if (!context) {
    throw new Error('useShopify must be used within a ShopifyProvider');
  }
  return context;
};

export const ShopifyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [client, setClient] = useState<ShopifyBuy.Client | null>(null);
  const [config, setConfig] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<ShopifyBuy.Cart | null>(null);

  useEffect(() => {
    loadShopifyConfig();
    
    // Add context to window for admin page integration
    (window as any).shopifyContext = {
      reloadConfig,
      testConnection,
    };
  }, []);

  const loadShopifyConfig = async () => {
    try {
      console.log('📡 Carregando configuração Shopify via Edge Function...');
      
      const { data, error } = await supabase.functions.invoke('get-shopify-config', {
        body: {}
      });

      if (error || !data?.success) {
        console.warn('Shopify not configured yet:', error || data?.error);
        setLoading(false);
        return;
      }

      const config = data.config;
      const shopifyClient = createShopifyClient({
        domain: config.store_url,
        storefrontAccessToken: config.storefront_access_token,
      });

      setClient(shopifyClient);
      setConfig(config);
      
      // Initialize cart with detailed logging
      console.log('🛒 Inicializando carrinho...');
      const existingCart = localStorage.getItem('shopify-cart-id');
      
      if (existingCart) {
        console.log('📦 Carrinho existente encontrado:', existingCart);
        try {
          const cartData = await shopifyClient.checkout.fetch(existingCart);
          console.log('✅ Carrinho carregado com sucesso:', {
            id: cartData.id,
            itemCount: cartData.lineItems.length,
            totalPrice: cartData.totalPrice
          });
          setCart(cartData);
        } catch (error) {
          console.warn('⚠️ Erro ao carregar carrinho existente, criando novo:', error);
          // If cart doesn't exist, create a new one
          const newCart = await shopifyClient.checkout.create();
          console.log('✅ Novo carrinho criado:', newCart.id);
          setCart(newCart);
          localStorage.setItem('shopify-cart-id', newCart.id);
        }
      } else {
        console.log('🆕 Criando novo carrinho...');
        const newCart = await shopifyClient.checkout.create();
        console.log('✅ Novo carrinho criado:', newCart.id);
        setCart(newCart);
        localStorage.setItem('shopify-cart-id', newCart.id);
      }

      console.log('✅ Shopify configurado com sucesso!');
      
    } catch (error) {
      console.error('Erro ao carregar configuração Shopify:', error);
    } finally {
      setLoading(false);
    }
  };

  const reloadConfig = async () => {
    console.log('🔄 Recarregando configuração Shopify sem reload da página...');
    setLoading(true);
    await loadShopifyConfig();
  };

  const testConnection = async (): Promise<boolean> => {
    try {
      console.log('🔍 Testando conexão com Shopify via Edge Function...');
      
      const { data, error } = await supabase.functions.invoke('get-shopify-config', {
        body: {}
      });

      if (error || !data?.success) {
        console.log('❌ Configuração não encontrada:', error || data?.error);
        return false;
      }

      const config = data.config;
      const testClient = createShopifyClient({
        domain: config.store_url,
        storefrontAccessToken: config.storefront_access_token,
      });

      const shop = await testClient.shop.fetchInfo();
      console.log('✅ Conexão testada com sucesso:', shop.name);
      return true;
    } catch (error) {
      console.error('❌ Erro ao testar conexão:', error);
      return false;
    }
  };

  const addToCart = async (variantId: string, quantity: number = 1) => {
    console.log('🛒 Tentando adicionar ao carrinho:', { variantId, quantity });
    
    if (!client) {
      console.error('❌ Cliente Shopify não inicializado');
      return;
    }
    
    if (!cart) {
      console.error('❌ Carrinho não inicializado');
      return;
    }

    try {
      console.log('✅ Cliente e carrinho válidos, adicionando item...');
      
      const lineItemsToAdd = [{
        variantId,
        quantity,
      }];

      console.log('📦 Itens para adicionar:', lineItemsToAdd);
      console.log('🆔 ID do carrinho:', cart.id);

      const updatedCart = await client.checkout.addLineItems(cart.id, lineItemsToAdd);
      
      console.log('✅ Item adicionado com sucesso!');
      console.log('📊 Carrinho atualizado:', {
        totalItems: updatedCart.lineItems.length,
        totalPrice: updatedCart.totalPrice
      });
      
      setCart(updatedCart);
      
      // Update localStorage with current cart
      localStorage.setItem('shopify-cart-id', updatedCart.id);
      
    } catch (error) {
      console.error('❌ Erro ao adicionar item ao carrinho:', error);
      
      // Try to recreate cart if it's invalid
      try {
        console.log('🔄 Tentando recriar carrinho...');
        const newCart = await client.checkout.create();
        setCart(newCart);
        localStorage.setItem('shopify-cart-id', newCart.id);
        
        // Retry adding to new cart
        const updatedCart = await client.checkout.addLineItems(newCart.id, [{
          variantId,
          quantity,
        }]);
        setCart(updatedCart);
        console.log('✅ Item adicionado após recriar carrinho!');
        
      } catch (retryError) {
        console.error('❌ Falha ao recriar carrinho:', retryError);
      }
    }
  };

  const removeFromCart = async (lineItemId: string) => {
    console.log('🗑️ Removendo item do carrinho:', lineItemId);
    
    if (!client || !cart) {
      console.error('❌ Cliente ou carrinho não disponível');
      return;
    }

    try {
      const updatedCart = await client.checkout.removeLineItems(cart.id, [lineItemId]);
      setCart(updatedCart);
      console.log('✅ Item removido com sucesso!');
      
      // Update localStorage
      localStorage.setItem('shopify-cart-id', updatedCart.id);
      
    } catch (error) {
      console.error('❌ Erro ao remover item do carrinho:', error);
    }
  };

  const updateCartItem = async (lineItemId: string, quantity: number) => {
    console.log('📝 Atualizando item do carrinho:', { lineItemId, quantity });
    
    if (!client || !cart) {
      console.error('❌ Cliente ou carrinho não disponível');
      return;
    }

    try {
      const lineItemsToUpdate = [{
        id: lineItemId,
        quantity,
      }];

      const updatedCart = await client.checkout.updateLineItems(cart.id, lineItemsToUpdate);
      setCart(updatedCart);
      console.log('✅ Item atualizado com sucesso!');
      
      // Update localStorage
      localStorage.setItem('shopify-cart-id', updatedCart.id);
      
    } catch (error) {
      console.error('❌ Erro ao atualizar item do carrinho:', error);
    }
  };

  const checkout = () => {
    if (cart && cart.webUrl) {
      window.open(cart.webUrl, '_blank');
    }
  };

  const cartCount = cart?.lineItems?.length || 0;

  return (
    <ShopifyContext.Provider value={{
      client,
      config,
      loading,
      cart,
      addToCart,
      removeFromCart,
      updateCartItem,
      checkout,
      cartCount,
      reloadConfig,
      testConnection,
    }}>
      {children}
    </ShopifyContext.Provider>
  );
};