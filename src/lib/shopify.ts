import Client from 'shopify-buy';

export interface ShopifyConfig {
  domain: string;
  storefrontAccessToken: string;
}

export const createShopifyClient = (config: ShopifyConfig) => {
  return Client.buildClient({
    domain: config.domain,
    storefrontAccessToken: config.storefrontAccessToken,
  });
};

export const formatPrice = (amount: string | number, currencyCode: string = 'BRL') => {
  const price = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: currencyCode,
  }).format(price);
};

export const extractShopifyId = (gid: string) => {
  return gid.split('/').pop() || '';
};