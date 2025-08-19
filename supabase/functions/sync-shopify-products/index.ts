import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Client from 'https://esm.sh/shopify-buy@2.17.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get Shopify configuration
    const { data: config, error: configError } = await supabase
      .from('shopify_config')
      .select('*')
      .single()

    if (configError || !config) {
      throw new Error('Shopify configuration not found')
    }

    // Create Shopify client
    const client = Client.buildClient({
      domain: config.store_url,
      storefrontAccessToken: config.storefront_access_token,
    })

    console.log('Fetching products from Shopify...')

    // Fetch products from Shopify
    const products = await client.product.fetchAll()

    console.log(`Found ${products.length} products`)

    // Process and save products
    for (const product of products) {
      const productData = {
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
      }

      // Upsert product
      const { error: upsertError } = await supabase
        .from('products')
        .upsert([productData], { onConflict: 'shopify_id' })

      if (upsertError) {
        console.error('Error upserting product:', upsertError)
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Synchronized ${products.length} products`,
        count: products.length 
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )

  } catch (error) {
    console.error('Sync error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )
  }
})