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

    // Process and validate products
    console.log('⚙️ Processing products...');
    
    const validatedProducts = [];
    const invalidProducts = [];
    
    for (const product of products) {
      try {
        // Validate product has required fields
        if (!product.id || !product.title) {
          console.warn(`⚠️ Skipping product without ID or title:`, product.id);
          invalidProducts.push({ id: product.id, reason: 'Missing ID or title' });
          continue;
        }

        // Handle price validation - allow null for products without valid prices
        let price = null;
        let compareAtPrice = null;

        if (product.variants && product.variants.length > 0) {
          const firstVariant = product.variants[0];
          
          // Parse price with proper validation
          if (firstVariant.price && !isNaN(parseFloat(firstVariant.price))) {
            price = parseFloat(firstVariant.price);
          }
          
          // Parse compare at price
          if (firstVariant.compareAtPrice && !isNaN(parseFloat(firstVariant.compareAtPrice))) {
            compareAtPrice = parseFloat(firstVariant.compareAtPrice);
          }
        }

        const processedProduct = {
          id: product.id.split('/').pop(),
          shopify_id: product.id,
          title: product.title,
          description: product.description || null,
          price: price,
          compare_at_price: compareAtPrice,
          images: (product.images || []).map((img: any) => ({
            id: img.id,
            src: img.src,
            altText: img.altText || null,
          })),
          variants: (product.variants || []).map((variant: any) => ({
            id: variant.id,
            title: variant.title,
            price: variant.price,
            compareAtPrice: variant.compareAtPrice,
            available: variant.available,
            selectedOptions: variant.selectedOptions || [],
          })),
          tags: product.tags || [],
          product_type: product.productType || null,
          vendor: product.vendor || null,
          available: product.availableForSale || false,
        };

        validatedProducts.push(processedProduct);
        console.log(`✅ Processed product: ${processedProduct.title} (Price: ${price || 'N/A'})`);

      } catch (error) {
        console.error(`❌ Error processing product ${product.id}:`, error);
        invalidProducts.push({ 
          id: product.id, 
          title: product.title,
          reason: error.message 
        });
      }
    }

    console.log(`📊 Processing summary: ${validatedProducts.length} valid, ${invalidProducts.length} invalid products`);
    
    if (invalidProducts.length > 0) {
      console.warn('⚠️ Invalid products:', invalidProducts);
    }

    if (validatedProducts.length === 0) {
      console.warn('⚠️ No valid products to sync');
      return new Response(
        JSON.stringify({
          success: false,
          message: 'No valid products found to sync',
          totalFetched: products.length,
          validProducts: 0,
          invalidProducts: invalidProducts.length,
          invalidProductDetails: invalidProducts,
          timestamp: new Date().toISOString()
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    console.log(`💾 Upserting ${validatedProducts.length} products to database...`);

    // Batch upsert products
    const { error: upsertError } = await supabase
      .from('products')
      .upsert(validatedProducts, {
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
        message: `Successfully synced ${validatedProducts.length} of ${products.length} products`,
        totalFetched: products.length,
        validProducts: validatedProducts.length,
        invalidProducts: invalidProducts.length,
        invalidProductDetails: invalidProducts.length > 0 ? invalidProducts : undefined,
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