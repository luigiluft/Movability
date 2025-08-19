import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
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
    
    // Fetch Shopify configuration from database
    const { data: config, error: configError } = await supabase
      .from('shopify_config')
      .select('*')
      .single();

    if (configError) {
      console.error('❌ Config error:', configError);
      throw new Error(`Shopify configuration error: ${configError.message}`);
    }
    
    if (!config || !config.store_url || !config.storefront_access_token) {
      console.error('❌ Missing Shopify configuration');
      throw new Error('Missing store_url or storefront_access_token in configuration');
    }

    console.log('✅ Shopify config loaded:', { store_url: config.store_url });

    // GraphQL query to fetch products with variants and collections
    const graphqlQuery = `
      query getProducts($first: Int!) {
        products(first: $first) {
          edges {
            node {
              id
              title
              description
              handle
              productType
              vendor
              tags
              availableForSale
              createdAt
              updatedAt
              images(first: 10) {
                edges {
                  node {
                    id
                    url
                    altText
                  }
                }
              }
              variants(first: 50) {
                edges {
                  node {
                    id
                    title
                    price {
                      amount
                      currencyCode
                    }
                    compareAtPrice {
                      amount
                      currencyCode
                    }
                    availableForSale
                    selectedOptions {
                      name
                      value
                    }
                  }
                }
              }
              collections(first: 10) {
                edges {
                  node {
                    id
                    title
                    handle
                  }
                }
              }
            }
          }
        }
      }
    `;

    // Make GraphQL request to Shopify
    console.log('📦 Fetching products from Shopify GraphQL API...');
    const shopifyResponse = await fetch(`https://${config.store_url}/api/2023-10/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': config.storefront_access_token,
      },
      body: JSON.stringify({
        query: graphqlQuery,
        variables: { first: 100 }
      }),
    });

    if (!shopifyResponse.ok) {
      throw new Error(`Shopify API error: ${shopifyResponse.status} - ${shopifyResponse.statusText}`);
    }

    const shopifyData = await shopifyResponse.json();
    
    if (shopifyData.errors) {
      throw new Error(`GraphQL errors: ${JSON.stringify(shopifyData.errors)}`);
    }

    const products = shopifyData.data?.products?.edges || [];
    console.log(`✅ Fetched ${products.length} products from Shopify`);

    if (products.length === 0) {
      console.warn('⚠️ No products found in Shopify');
      return new Response(
        JSON.stringify({
          success: true,
          message: 'No products found to sync',
          totalFetched: 0,
          validProducts: 0,
          timestamp: new Date().toISOString()
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // Process products and extract collections
    console.log('⚙️ Processing products and collections...');
    
    const processedProducts = [];
    const collectionsMap = new Map();

    for (const { node: product } of products) {
      try {
        // Extract collections for this product
        const productCollections = product.collections?.edges?.map(({ node }: any) => ({
          shopify_id: node.id,
          name: node.title,
          handle: node.handle,
        })) || [];

        // Add collections to our map
        productCollections.forEach((collection: any) => {
          if (!collectionsMap.has(collection.shopify_id)) {
            collectionsMap.set(collection.shopify_id, collection);
          }
        });

        // Extract price and variant info (CRITICAL FIX)
        let price = null;
        let compareAtPrice = null;
        let defaultVariantId = null;
        
        if (product.variants?.edges?.length > 0) {
          const firstVariant = product.variants.edges[0].node;
          
          // Store the full global ID for the default variant
          defaultVariantId = firstVariant.id;
          
          // Extract price correctly from GraphQL response
          if (firstVariant.price?.amount) {
            price = parseFloat(firstVariant.price.amount);
            console.log(`💰 Price extracted for ${product.title}: R$ ${price}`);
          } else {
            console.warn(`⚠️ No price found for product ${product.title}`);
          }
          
          if (firstVariant.compareAtPrice?.amount) {
            compareAtPrice = parseFloat(firstVariant.compareAtPrice.amount);
            console.log(`🏷️ Compare price for ${product.title}: R$ ${compareAtPrice}`);
          }
        } else {
          console.warn(`⚠️ No variants found for product ${product.title}`);
        }

        const processedProduct = {
          id: product.id.split('/').pop(),
          shopify_id: product.id,
          title: product.title,
          description: product.description || null,
          price: price,
          compare_at_price: compareAtPrice,
          handle: product.handle,
          product_type: product.productType || null,
          vendor: product.vendor || null,
          available: product.availableForSale || false,
          tags: product.tags || [],
          images: product.images?.edges?.map(({ node }: any) => ({
            id: node.id,
            src: node.url,
            altText: node.altText || null,
          })) || [],
          variants: product.variants?.edges?.map(({ node }: any) => ({
            id: node.id,
            title: node.title,
            price: parseFloat(node.price?.amount || '0'),
            compareAtPrice: node.compareAtPrice ? parseFloat(node.compareAtPrice.amount) : null,
            available: node.availableForSale,
            selectedOptions: node.selectedOptions || [],
          })) || [],
          collections: productCollections.map((c: any) => c.shopify_id),
          created_at: product.createdAt,
          updated_at: product.updatedAt || new Date().toISOString(),
          default_variant_id: defaultVariantId, // Store default variant ID for cart operations
        };

        processedProducts.push(processedProduct);
        console.log(`✅ Processed product: ${processedProduct.title} (Price: ${price ? `R$ ${price}` : 'N/A'})`);

      } catch (error) {
        console.error(`❌ Error processing product ${product.id}:`, error);
      }
    }

    console.log(`📊 Processing summary: ${processedProducts.length} products processed`);
    
    if (processedProducts.length === 0) {
      throw new Error('No products were successfully processed');
    }

    // Sync collections first
    console.log('📂 Syncing collections...');
    const collectionsArray = Array.from(collectionsMap.values());
    
    if (collectionsArray.length > 0) {
      const { error: collectionsError } = await supabase
        .from('categories')
        .upsert(
          collectionsArray.map((collection: any) => ({
            shopify_collection_id: collection.shopify_id,
            name: collection.name,
            sort_order: 0,
          })),
          { onConflict: 'shopify_collection_id' }
        );

      if (collectionsError) {
        console.error('⚠️ Collections sync error:', collectionsError);
      } else {
        console.log(`✅ Synced ${collectionsArray.length} collections`);
      }
    }

    // Sync products
    console.log(`💾 Upserting ${processedProducts.length} products to database...`);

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
        message: `Successfully synced ${processedProducts.length} products and ${collectionsArray.length} collections`,
        totalFetched: products.length,
        validProducts: processedProducts.length,
        collectionsCount: collectionsArray.length,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('💥 Sync failed:', error);
    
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