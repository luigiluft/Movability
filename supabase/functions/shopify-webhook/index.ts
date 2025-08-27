import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-shopify-topic, x-shopify-shop-domain, x-shopify-webhook-id',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🔄 Shopify webhook received');
    
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get webhook headers
    const topic = req.headers.get('x-shopify-topic');
    const shopDomain = req.headers.get('x-shopify-shop-domain');
    
    console.log(`📦 Webhook topic: ${topic} from ${shopDomain}`);

    // Parse webhook data
    const orderData = await req.json();
    console.log('📋 Order data received:', JSON.stringify(orderData, null, 2));

    // Only process order creation and payment webhooks
    if (topic !== 'orders/create' && topic !== 'orders/paid') {
      console.log(`⏭️ Skipping webhook topic: ${topic}`);
      return new Response(JSON.stringify({ message: 'Webhook processed but ignored' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Extract customer and order information
    const customerData = {
      shopify_order_id: orderData.id?.toString(),
      order_number: orderData.order_number?.toString() || orderData.name,
      email: orderData.email || orderData.customer?.email,
      customer_name: orderData.customer ? 
        `${orderData.customer.first_name || ''} ${orderData.customer.last_name || ''}`.trim() :
        orderData.billing_address ? 
        `${orderData.billing_address.first_name || ''} ${orderData.billing_address.last_name || ''}`.trim() :
        'Cliente',
      phone: orderData.customer?.phone || orderData.billing_address?.phone,
      total_price: parseFloat(orderData.total_price || '0'),
      currency: orderData.currency || 'BRL',
      financial_status: orderData.financial_status,
      fulfillment_status: orderData.fulfillment_status,
      line_items: orderData.line_items || [],
      shipping_address: orderData.shipping_address,
      billing_address: orderData.billing_address,
      customer_data: orderData.customer || {},
    };

    console.log('💾 Processed customer data:', JSON.stringify(customerData, null, 2));

    // Upsert order data to Supabase
    const { data, error } = await supabase
      .from('shopify_orders')
      .upsert(customerData, {
        onConflict: 'shopify_order_id',
        ignoreDuplicates: false
      })
      .select();

    if (error) {
      console.error('❌ Error saving order to Supabase:', error);
      return new Response(JSON.stringify({ error: 'Failed to save order data' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('✅ Order saved successfully:', data);

    return new Response(JSON.stringify({ 
      message: 'Webhook processed successfully',
      order_id: customerData.shopify_order_id,
      customer: customerData.customer_name,
      email: customerData.email
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('❌ Error processing Shopify webhook:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});