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
    // Diagnóstico detalhado de secrets
    const clientId = Deno.env.get('TIDIO_CLIENT_ID');
    const clientSecret = Deno.env.get('TIDIO_CLIENT_SECRET');
    
    console.log(`[${traceId}] Verificando secrets do Supabase:`);
    console.log(`[${traceId}] - TIDIO_CLIENT_ID encontrado: ${clientId ? 'SIM' : 'NÃO'}`);
    console.log(`[${traceId}] - TIDIO_CLIENT_SECRET encontrado: ${clientSecret ? 'SIM' : 'NÃO'}`);
    
    if (clientId) {
      console.log(`[${traceId}] - Client ID format check: ${clientId.length} chars, starts with '${clientId.substring(0, 3)}'`);
    }
    if (clientSecret) {
      console.log(`[${traceId}] - Client Secret format check: ${clientSecret.length} chars, starts with '${clientSecret.substring(0, 3)}'`);
    }
    
    if (!clientId || !clientSecret) {
      const missingSecrets = [];
      if (!clientId) missingSecrets.push('TIDIO_CLIENT_ID');
      if (!clientSecret) missingSecrets.push('TIDIO_CLIENT_SECRET');
      
      console.error(`[${traceId}] Secrets ausentes: ${missingSecrets.join(', ')}`);
      return new Response(JSON.stringify({ 
        success: false,
        error: `Credenciais Tidio não configuradas. Secrets ausentes: ${missingSecrets.join(', ')}`,
        diagnostic: {
          missing_secrets: missingSecrets,
          environment_check: 'FAILED'
        },
        trace_id: traceId
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validação detalhada de formato
    console.log(`[${traceId}] Validando formato das credenciais`);
    try {
      validateCredentials(clientId, clientSecret);
      console.log(`[${traceId}] Validação de formato: APROVADA`);
    } catch (validationError) {
      console.error(`[${traceId}] Validação de formato: REPROVADA - ${validationError.message}`);
      return new Response(JSON.stringify({ 
        success: false,
        error: `Formato inválido das credenciais: ${validationError.message}`,
        diagnostic: {
          client_id_format: clientId?.startsWith('ci_') ? 'VALID' : 'INVALID',
          client_secret_format: clientSecret?.startsWith('cs_') ? 'VALID' : 'INVALID',
          validation_error: validationError.message
        },
        trace_id: traceId
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`[${traceId}] Iniciando requisição para Tidio API`);
    console.log(`[${traceId}] - Endpoint: https://api.tidio.com/operators`);
    console.log(`[${traceId}] - Headers configurados com credenciais válidas`);

    // Test connection with Tidio API
    const response = await fetch('https://api.tidio.com/operators', {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
        'Accept': 'application/json',
        'User-Agent': 'Luft-Bikes-Integration/1.0',
        'Content-Type': 'application/json',
      }
    });

    console.log(`[${traceId}] Resposta da Tidio API recebida:`);
    console.log(`[${traceId}] - Status: ${response.status} ${response.statusText}`);
    console.log(`[${traceId}] - Headers: ${JSON.stringify(Object.fromEntries(response.headers))}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${traceId}] Tidio API error details:`, {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
        headers: Object.fromEntries(response.headers)
      });
      
      let errorMessage = 'Falha na conexão com Tidio';
      let diagnostic = {
        api_status: response.status,
        api_response: errorText,
        credentials_sent: true
      };

      if (response.status === 401) {
        errorMessage = 'Credenciais inválidas. Verifique se o Client ID e Client Secret estão corretos e são do tipo OpenAPI.';
        diagnostic.issue = 'AUTHENTICATION_FAILED';
      } else if (response.status === 429) {
        errorMessage = 'Rate limit excedido. Tente novamente em alguns minutos.';
        diagnostic.issue = 'RATE_LIMITED';
      } else if (response.status === 403) {
        errorMessage = 'Acesso negado. A API pode estar desabilitada na sua conta Tidio ou as credenciais não têm permissões suficientes.';
        diagnostic.issue = 'API_ACCESS_DISABLED';
      } else if (response.status >= 500) {
        errorMessage = 'Erro no servidor da Tidio. Tente novamente mais tarde.';
        diagnostic.issue = 'TIDIO_SERVER_ERROR';
      } else {
        diagnostic.issue = 'UNKNOWN_API_ERROR';
      }
      
      return new Response(JSON.stringify({ 
        success: false,
        error: errorMessage,
        diagnostic,
        trace_id: traceId
      }), {
        status: response.status === 429 ? 429 : 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    console.log(`[${traceId}] Conexão bem-sucedida!`);
    console.log(`[${traceId}] - Operadores encontrados: ${Array.isArray(data) ? data.length : 0}`);
    console.log(`[${traceId}] - Dados recebidos:`, JSON.stringify(data, null, 2));
    
    const operatorsCount = Array.isArray(data) ? data.length : 0;
    
    return new Response(JSON.stringify({ 
      success: true,
      message: `Conexão com Tidio estabelecida com sucesso! ${operatorsCount} operadores encontrados.`,
      operators_count: operatorsCount,
      diagnostic: {
        credentials_valid: true,
        api_accessible: true,
        connection_successful: true,
        api_response_type: Array.isArray(data) ? 'array' : typeof data
      },
      trace_id: traceId
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error(`[${traceId}] Erro crítico ao testar conexão Tidio:`, {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    return new Response(JSON.stringify({ 
      success: false,
      error: 'Erro interno do servidor',
      diagnostic: {
        error_type: error.name,
        error_message: error.message,
        connection_attempt: 'FAILED'
      },
      trace_id: traceId
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});