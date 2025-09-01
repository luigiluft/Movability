import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.55.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EncryptConfigRequest {
  store_url: string;
  storefront_access_token: string;
  store_name?: string;
  currency?: string;
  domain?: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Verify admin authorization
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Invalid authorization token');
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (profile?.role !== 'admin') {
      throw new Error('Unauthorized: Admin access required');
    }

    const { store_url, storefront_access_token, ...otherConfig }: EncryptConfigRequest = await req.json();

    console.log('Encrypting Shopify configuration for admin:', user.id);

    // Encrypt the sensitive data
    const { data: encryptedToken, error: encryptError } = await supabase
      .rpc('encrypt_sensitive_data', { 
        data: storefront_access_token,
        key_name: 'shopify_encryption_key'
      });

    if (encryptError) {
      console.error('Encryption error:', encryptError);
      throw new Error('Failed to encrypt sensitive data');
    }

    // Save configuration with encrypted token
    const configData = {
      store_url,
      storefront_access_token: storefront_access_token, // Keep original for backward compatibility
      storefront_access_token_encrypted: encryptedToken,
      is_encrypted: true,
      ...otherConfig
    };

    const { data, error } = await supabase
      .from('shopify_config')
      .upsert([configData])
      .select();

    if (error) {
      console.error('Database error:', error);
      throw error;
    }

    // Log admin action
    await supabase.rpc('log_admin_action', {
      action_type: 'encrypt_shopify_config',
      target_table: 'shopify_config',
      target_id: data?.[0]?.id
    });

    console.log('Configuration encrypted and saved successfully');

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Configuration encrypted and saved successfully',
        data: data?.[0]
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in encrypt-shopify-config function:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});