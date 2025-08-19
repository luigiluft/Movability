import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Client from 'https://esm.sh/shopify-buy@3.0.7'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('🚀 Starting Shopify product sync...');

  try {
    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    console.log('📡 Fetching Shopify configuration...');
    
    // Fetch Shopify configuration
    const { data: config, error: configError } = await supabase
      .from('shopify_config')
      .select('*')
      .single();

    if (configError) {
      console.error('❌ Config error:', configError);
      throw new Error(`Shopify configuration error: ${configError.message}`);
    }
    
    if (!config) {
      console.error('❌ No Shopify configuration found');
      throw new Error('Shopify configuration not found');
    }

    console.log('✅ Shopify config loaded:', { store_url: config.store_url });

    if (!config.store_url || !config.storefront_access_token) {
      console.error('❌ Missing required Shopify credentials');
      throw new Error('Missing store_url or storefront_access_token in configuration');
    }

    // Build Shopify client
    console.log('🔧 Building Shopify client...');
    const client = Client.buildClient({
      domain: config.store_url,
      storefrontAccessToken: config.storefront_access_token,
    });

    // Fetch all products from Shopify
    console.log('📦 Fetching products from Shopify...');
    const products = await client.product.fetchAll();
    console.log(`✅ Fetched ${products.length} products from Shopify`);

    // Process and insert products
    console.log('⚙️ Processing products...');
    const processedProducts = products.map((product: any) => {
      return {
        id: product.id.split('/').pop(),
        shopify_id: product.id,
        title: product.title,
        description: product.description,
        price: parseFloat(product.variants[0]?.price || '0'),
        compare_at_price: product.variants[0]?.compareAtPrice ? parseFloat(product.variants[0].compareAtPrice) : null,
        images: product.images.map((img: any) => ({
          id: img.id,
          src: img.src,
          altText: img.altText,
        })),
        variants: product.variants.map((variant: any) => ({
          id: variant.id,
          title: variant.title,
          price: variant.price,
          compareAtPrice: variant.compareAtPrice,
          available: variant.available,
          selectedOptions: variant.selectedOptions,
        })),
        tags: product.tags,
        product_type: product.productType,
        vendor: product.vendor,
        available: product.availableForSale,
      };
    });

    console.log(`💾 Upserting ${processedProducts.length} products to database...`);

    // Batch upsert products
    const { error: upsertError } = await supabase
      .from('products')
      .upsert(processedProducts, {
        onConflict: 'shopify_id'
      });

    if (upsertError) {
      console.error('❌ Upsert error:', upsertError);
      throw new Error(`Failed to sync products: ${upsertError.message}`);
    }

    console.log('✅ Products synchronized successfully!');

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully synced ${products.length} products`,
        count: products.length,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('💥 Sync failed:', error);
    
    // Provide more detailed error information
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
        timestamp: new Date().toISOString(),
        details: error instanceof Error ? error.stack : null
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});