import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { client_id, client_secret } = await req.json();
    
    if (!client_id || !client_secret) {
      return new Response(JSON.stringify({ 
        error: 'Client ID e Client Secret são obrigatórios' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Testar conexão com a API do Tidio usando os headers corretos
    const response = await fetch('https://api.tidio.com/operators', {
      method: 'GET',
      headers: {
        'X-Tidio-Openapi-Client-Id': client_id,
        'X-Tidio-Openapi-Client-Secret': client_secret,
        'Accept': 'application/json; version=1',
      }
    });

    if (!response.ok) {
      throw new Error(`Tidio API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    return new Response(JSON.stringify({ 
      success: true,
      message: 'Conexão com Tidio estabelecida com sucesso',
      operators_count: data.operators?.length || 0
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Erro ao testar conexão Tidio:', error);
    
    return new Response(JSON.stringify({ 
      success: false,
      error: 'Falha na conexão com Tidio',
      details: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});