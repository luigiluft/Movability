import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Validate Tidio credential format
const validateCredentials = (clientId: string, clientSecret: string) => {
  if (!clientId?.startsWith('ci_')) {
    throw new Error('Client ID deve começar com "ci_"');
  }
  if (!clientSecret?.startsWith('cs_')) {
    throw new Error('Client Secret deve começar com "cs_"');
  }
};

// Generate trace ID for debugging
const generateTraceId = () => `tidio-test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const traceId = generateTraceId();
  console.log(`[${traceId}] Iniciando teste de conexão Tidio`);

  try {
    // Get credentials from Supabase secrets instead of request body
    const clientId = Deno.env.get('TIDIO_CLIENT_ID');
    const clientSecret = Deno.env.get('TIDIO_CLIENT_SECRET');
    
    if (!clientId || !clientSecret) {
      console.error(`[${traceId}] Credenciais Tidio não configuradas nos secrets do Supabase`);
      return new Response(JSON.stringify({ 
        success: false,
        error: 'Credenciais Tidio não configuradas. Configure TIDIO_CLIENT_ID e TIDIO_CLIENT_SECRET nos secrets do Supabase.',
        trace_id: traceId
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate credential format
    try {
      validateCredentials(clientId, clientSecret);
    } catch (validationError) {
      console.error(`[${traceId}] Erro de validação:`, validationError.message);
      return new Response(JSON.stringify({ 
        success: false,
        error: validationError.message,
        trace_id: traceId
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`[${traceId}] Testando conexão com Tidio API`);

    // Test connection with Tidio API
    const response = await fetch('https://api.tidio.com/operators', {
      method: 'GET',
      headers: {
        'X-Tidio-Openapi-Client-Id': clientId,
        'X-Tidio-Openapi-Client-Secret': clientSecret,
        'Accept': 'application/json; version=1',
        'trace-id': traceId,
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${traceId}] Tidio API error: ${response.status} ${response.statusText}`, errorText);
      
      let errorMessage = 'Falha na conexão com Tidio';
      if (response.status === 401) {
        errorMessage = 'Credenciais inválidas. Verifique o Client ID e Client Secret.';
      } else if (response.status === 429) {
        errorMessage = 'Rate limit excedido. Tente novamente em alguns minutos.';
      } else if (response.status === 403) {
        errorMessage = 'Acesso negado. Verifique as permissões da API.';
      }
      
      return new Response(JSON.stringify({ 
        success: false,
        error: errorMessage,
        status_code: response.status,
        trace_id: traceId
      }), {
        status: response.status === 429 ? 429 : 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    console.log(`[${traceId}] Conexão bem-sucedida. Operadores encontrados: ${data.operators?.length || 0}`);
    
    return new Response(JSON.stringify({ 
      success: true,
      message: 'Conexão com Tidio estabelecida com sucesso',
      operators_count: data.operators?.length || 0,
      trace_id: traceId
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error(`[${traceId}] Erro ao testar conexão Tidio:`, error);
    
    return new Response(JSON.stringify({ 
      success: false,
      error: 'Erro interno do servidor',
      details: error.message,
      trace_id: traceId
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});