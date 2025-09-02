import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🔧 Getting Shopify configuration from secrets...');
    
    // Get configuration from Supabase secrets
    const storeDomain = Deno.env.get('SHOPIFY_STORE_DOMAIN');
    const storefrontAccessToken = Deno.env.get('SHOPIFY_STOREFRONT_ACCESS_TOKEN');

    console.log('🔍 Secret debugging:');
    console.log(`- SHOPIFY_STORE_DOMAIN: ${storeDomain ? `"${storeDomain}"` : 'NOT FOUND'}`);
    console.log(`- SHOPIFY_STOREFRONT_ACCESS_TOKEN: ${storefrontAccessToken ? `"${storefrontAccessToken.substring(0, 10)}..."` : 'NOT FOUND'}`);

    if (!storeDomain || !storefrontAccessToken) {
      console.error('❌ Missing Shopify configuration in secrets');
      console.error(`Store Domain: ${storeDomain ? '✅ Present' : '❌ Missing'}`);
      console.error(`Access Token: ${storefrontAccessToken ? '✅ Present' : '❌ Missing'}`);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Shopify configuration not found in secrets. Please configure SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN.' 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log(`✅ Configuration loaded - Store: ${storeDomain}`);

    // Test connection to Shopify to get fresh store info
    const apiUrl = `https://${storeDomain}/api/2023-10/graphql.json`;
    console.log(`🌐 API URL: ${apiUrl}`);
    
    const headers = {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': storefrontAccessToken,
    };

    const shopQuery = `
      query getShop {
        shop {
          name
          description
          primaryDomain {
            url
          }
        }
      }
    `;

    console.log('🔍 Testing Shopify API connection...');
    console.log('📋 GraphQL Query:', shopQuery.replace(/\s+/g, ' ').trim());
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        query: shopQuery
      })
    });

    console.log(`📡 Response Status: ${response.status} ${response.statusText}`);
    
    if (!response.ok) {
      console.error(`❌ HTTP Error: ${response.status} ${response.statusText}`);
      const responseText = await response.text();
      console.error('❌ Response body:', responseText);
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('📦 Response data:', JSON.stringify(data, null, 2));
    
    if (data.errors) {
      console.error('❌ GraphQL Errors:', data.errors);
      throw new Error(`GraphQL error: ${data.errors[0]?.message}`);
    }

    const shop = data.data?.shop;
    
    if (!shop) {
      console.error('❌ No shop data returned from Shopify');
      throw new Error('No shop data returned from Shopify API');
    }

    console.log(`✅ Successfully connected to shop: ${shop.name}`);

    return new Response(
      JSON.stringify({ 
        success: true,
        config: {
          store_url: storeDomain,
          storefront_access_token: storefrontAccessToken,
          store_name: shop.name,
          description: shop.description || '',
          domain: shop.primaryDomain?.url || `https://${storeDomain}`,
          currency: 'BRL',
          // Fresh data from Shopify API
          fresh: true,
          updated_at: new Date().toISOString()
        }
      }),
      { 
        status: 200,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        } 
      }
    );

  } catch (error) {
    console.error('❌ Failed to get Shopify config:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});