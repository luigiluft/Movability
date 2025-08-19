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
      console.log('📡 Carregando configuração Shopify...');
      
      const { data, error } = await supabase
        .from('shopify_config')
        .select('*')
        .single();

      if (error || !data) {
        console.warn('Shopify not configured yet');
        setLoading(false);
        return;
      }

      const shopifyClient = createShopifyClient({
        domain: data.store_url,
        storefrontAccessToken: data.storefront_access_token,
      });

      setClient(shopifyClient);
      setConfig(data);
      
      // Initialize cart
      const existingCart = localStorage.getItem('shopify-cart-id');
      if (existingCart) {
        try {
          const cartData = await shopifyClient.checkout.fetch(existingCart);
          setCart(cartData);
        } catch (error) {
          // If cart doesn't exist, create a new one
          const newCart = await shopifyClient.checkout.create();
          setCart(newCart);
          localStorage.setItem('shopify-cart-id', newCart.id);
        }
      } else {
        const newCart = await shopifyClient.checkout.create();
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
      console.log('🔍 Testando conexão com Shopify...');
      
      const { data } = await supabase
        .from('shopify_config')
        .select('*')
        .single();

      if (!data?.store_url || !data?.storefront_access_token) {
        console.log('❌ Configuração incompleta');
        return false;
      }

      const testClient = createShopifyClient({
        domain: data.store_url,
        storefrontAccessToken: data.storefront_access_token,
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
    if (!client || !cart) return;

    try {
      const lineItemsToAdd = [{
        variantId,
        quantity,
      }];

      const updatedCart = await client.checkout.addLineItems(cart.id, lineItemsToAdd);
      setCart(updatedCart);
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const removeFromCart = async (lineItemId: string) => {
    if (!client || !cart) return;

    try {
      const updatedCart = await client.checkout.removeLineItems(cart.id, [lineItemId]);
      setCart(updatedCart);
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const updateCartItem = async (lineItemId: string, quantity: number) => {
    if (!client || !cart) return;

    try {
      const lineItemsToUpdate = [{
        id: lineItemId,
        quantity,
      }];

      const updatedCart = await client.checkout.updateLineItems(cart.id, lineItemsToUpdate);
      setCart(updatedCart);
    } catch (error) {
      console.error('Error updating cart item:', error);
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