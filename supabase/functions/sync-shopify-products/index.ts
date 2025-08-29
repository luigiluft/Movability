import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.55.0';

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
    console.log('🚀 Starting Shopify products sync...');
    
    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Get Shopify configuration
    console.log('🔧 Loading Shopify configuration...');
    const { data: config, error: configError } = await supabase
      .from('shopify_config')
      .select('store_url, storefront_access_token')
      .single();

    if (configError || !config) {
      console.error('❌ No Shopify configuration found:', configError);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Shopify configuration not found. Please configure in admin panel.' 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (!config.store_url || !config.storefront_access_token) {
      console.error('❌ Incomplete Shopify configuration');
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Incomplete Shopify configuration. Please check store URL and access token.' 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log(`✅ Using store: ${config.store_url}`);

    // GraphQL queries
    const collectionsQuery = `
      query getCollections($first: Int!, $after: String) {
        collections(first: $first, after: $after) {
          edges {
            node {
              id
              title
              handle
            }
          }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    `;

    const productsQuery = `
      query getProducts($first: Int!, $after: String) {
        products(first: $first, after: $after) {
          edges {
            node {
              id
              title
              description
              productType
              vendor
              availableForSale
              tags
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
              variants(first: 10) {
                edges {
                  node {
                    id
                    title
                    availableForSale
                    price {
                      amount
                      currencyCode
                    }
                    compareAtPrice {
                      amount
                      currencyCode
                    }
                    selectedOptions {
                      name
                      value
                    }
                  }
                }
              }
              collections(first: 20) {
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
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    `;

    const apiUrl = `https://${config.store_url}/api/2023-10/graphql.json`;
    const headers = {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': config.storefront_access_token,
    };

    // Fetch all collections first
    console.log('📚 Fetching collections from Shopify...');
    const allCollections: any[] = [];
    let hasNextCollections = true;
    let afterCollections = null;

    while (hasNextCollections) {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query: collectionsQuery,
          variables: { first: 50, after: afterCollections }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.errors) {
        throw new Error(`GraphQL error: ${data.errors[0]?.message}`);
      }

      const collections = data.data.collections.edges;
      allCollections.push(...collections);
      
      hasNextCollections = data.data.collections.pageInfo.hasNextPage;
      afterCollections = data.data.collections.pageInfo.endCursor;
    }

    console.log(`📚 Found ${allCollections.length} collections`);

    // Fetch all products
    console.log('📦 Fetching products from Shopify...');
    const allProducts: any[] = [];
    let hasNextProducts = true;
    let afterProducts = null;

    while (hasNextProducts) {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query: productsQuery,
          variables: { first: 50, after: afterProducts }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.errors) {
        throw new Error(`GraphQL error: ${data.errors[0]?.message}`);
      }

      const products = data.data.products.edges;
      allProducts.push(...products);
      
      hasNextProducts = data.data.products.pageInfo.hasNextPage;
      afterProducts = data.data.products.pageInfo.endCursor;
    }

    console.log(`📦 Found ${allProducts.length} products`);

    // Process collections
    console.log('🏷️ Processing collections...');
    const collectionsToUpsert = allCollections.map(({ node }) => ({
      name: node.title,
      shopify_collection_id: node.id,
    }));

    // Upsert collections
    if (collectionsToUpsert.length > 0) {
      const { error: collectionsError } = await supabase
        .from('collections')
        .upsert(collectionsToUpsert, { 
          onConflict: 'shopify_collection_id' 
        });

      if (collectionsError) {
        console.error('❌ Error upserting collections:', collectionsError);
        throw new Error(`Failed to sync collections: ${collectionsError.message}`);
      }

      console.log(`✅ Synced ${collectionsToUpsert.length} collections`);
    }

    // Process products
    console.log('📦 Processing products...');
    const processedProducts = allProducts.map(({ node: product }) => {
      // Extract price from first variant
      let price = null;
      let compareAtPrice = null;
      let defaultVariantId = null;
      
      if (product.variants?.edges?.length > 0) {
        const firstVariant = product.variants.edges[0].node;
        defaultVariantId = firstVariant.id;
        
        if (firstVariant.price?.amount) {
          price = parseFloat(firstVariant.price.amount);
        }
        
        if (firstVariant.compareAtPrice?.amount) {
          compareAtPrice = parseFloat(firstVariant.compareAtPrice.amount);
        }
      }

      return {
        id: product.id.split('/').pop(),
        shopify_id: product.id,
        title: product.title,
        description: product.description || null,
        price: price,
        compare_at_price: compareAtPrice,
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
        created_at: product.createdAt,
        updated_at: product.updatedAt || new Date().toISOString(),
        default_variant_id: defaultVariantId,
      };
    });

    // Upsert products
    if (processedProducts.length > 0) {
      const { error: productsError } = await supabase
        .from('products')
        .upsert(processedProducts, {
          onConflict: 'shopify_id'
        });

      if (productsError) {
        console.error('❌ Error upserting products:', productsError);
        throw new Error(`Failed to sync products: ${productsError.message}`);
      }

      console.log(`✅ Synced ${processedProducts.length} products`);
    }

    // Get collection mapping
    console.log('🔗 Setting up product-collection relationships...');
    const { data: collections } = await supabase
      .from('collections')
      .select('id, name, shopify_collection_id');

    const collectionMap = new Map();
    collections?.forEach(col => {
      collectionMap.set(col.shopify_collection_id, col.id);
    });

    // Clear existing relationships for updated products
    const productIds = processedProducts.map(p => p.id);
    if (productIds.length > 0) {
      await supabase
        .from('product_collections')
        .delete()
        .in('product_id', productIds);
    }

    // Create new relationships
    const relationships: any[] = [];
    
    // Debug: Log collection mapping with focus on problematic collections
    console.log('📋 Available collections in mapping:');
    const seminovasCollection = collections?.find(c => c.name?.toLowerCase().includes('seminova'));
    const componentesCollection = collections?.find(c => c.name?.toLowerCase().includes('componente'));
    
    collections?.forEach(col => {
      console.log(`  - "${col.name}" (${col.shopify_collection_id}) -> ${col.id}`);
    });
    
    if (seminovasCollection) {
      console.log(`🔍 FOCUS: Seminovas collection found: ${seminovasCollection.shopify_collection_id} -> ${seminovasCollection.id}`);
    }
    if (componentesCollection) {
      console.log(`🔍 FOCUS: Componentes collection found: ${componentesCollection.shopify_collection_id} -> ${componentesCollection.id}`);
    }
    
    // Track products for specific collections
    let seminovasProducts = 0;
    let componentesProducts = 0;
    
    allProducts.forEach(({ node: product }) => {
      const productId = product.id.split('/').pop();
      const productCollections = product.collections?.edges || [];
      
      // Check if this product belongs to Seminovas or Componentes
      const belongsToSeminovas = productCollections.some(({ node: collection }: any) => 
        collection.title.toLowerCase().includes('seminova') || collection.id === seminovasCollection?.shopify_collection_id
      );
      const belongsToComponentes = productCollections.some(({ node: collection }: any) => 
        collection.title.toLowerCase().includes('componente') || collection.id === componentesCollection?.shopify_collection_id
      );
      
      if (belongsToSeminovas) {
        seminovasProducts++;
        console.log(`🔎 SEMINOVAS PRODUCT: "${product.title}" (${productId})`);
        productCollections.forEach(({ node: collection }: any) => {
          console.log(`   - In collection: "${collection.title}" (${collection.id})`);
        });
      }
      
      if (belongsToComponentes) {
        componentesProducts++;
        console.log(`🔎 COMPONENTES PRODUCT: "${product.title}" (${productId})`);
        productCollections.forEach(({ node: collection }: any) => {
          console.log(`   - In collection: "${collection.title}" (${collection.id})`);
        });
      }
      
      productCollections.forEach(({ node: collection }: any) => {
        const collectionId = collectionMap.get(collection.id);
        if (collectionId && productId) {
          relationships.push({
            product_id: productId,
            collection_id: collectionId,
          });
        } else if (!collectionId) {
          // Log unmapped collections for debugging, especially for problematic collections
          const isProblematic = collection.title.toLowerCase().includes('seminova') || 
                               collection.title.toLowerCase().includes('componente');
          if (isProblematic) {
            console.log(`❌ CRITICAL: Unmapped collection: "${collection.title}" (${collection.id}) for product "${product.title}"`);
            console.log(`   Available collection IDs:`, Array.from(collectionMap.keys()));
          } else {
            console.log(`⚠️ Unmapped collection: "${collection.title}" (${collection.id}) for product "${product.title}"`);
          }
        }
      });
    });
    
    console.log(`📊 SUMMARY: Found ${seminovasProducts} Seminovas products and ${componentesProducts} Componentes products`);

    console.log(`🔗 Creating ${relationships.length} product-collection relationships`);

    if (relationships.length > 0) {
      const { error: relationshipError } = await supabase
        .from('product_collections')
        .insert(relationships);

      if (relationshipError) {
        console.error('❌ Error creating relationships:', relationshipError);
        throw new Error(`Failed to create relationships: ${relationshipError.message}`);
      }

      console.log(`✅ Created ${relationships.length} relationships`);
    }

    // Final verification
    const { count: finalProductCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    const { count: finalCollectionCount } = await supabase
      .from('collections')
      .select('*', { count: 'exact', head: true });

    const { count: relationshipsCount } = await supabase
      .from('product_collections')
      .select('*', { count: 'exact', head: true });

    console.log(`📊 Sync completed: ${finalProductCount} products, ${finalCollectionCount} collections, ${relationshipsCount} relationships`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        validProducts: finalProductCount,
        collectionsCount: finalCollectionCount,
        relationshipsCount: relationshipsCount,
        message: 'Sync completed successfully!' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('❌ Sync failed:', error);
    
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