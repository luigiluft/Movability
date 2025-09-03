import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

// Validate Tidio credential format
const validateCredentials = (clientId: string, clientSecret: string) => {
  if (!clientId?.trim()) {
    throw new Error('Client ID está vazio ou inválido');
  }
  if (!clientSecret?.trim()) {
    throw new Error('Client Secret está vazio ou inválido');
  }
  if (!clientId.startsWith('ci_')) {
    throw new Error('Client ID deve começar com "ci_" (credencial OpenAPI)');
  }
  if (!clientSecret.startsWith('cs_')) {
    throw new Error('Client Secret deve começar com "cs_" (credencial OpenAPI)');
  }
  if (clientId.length < 10) {
    throw new Error('Client ID parece muito curto');
  }
  if (clientSecret.length < 10) {
    throw new Error('Client Secret parece muito curto');
  }
};

// Generate trace ID for debugging
const generateTraceId = () => `tidio-test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Retry with exponential backoff
const retryWithBackoff = async (fn: () => Promise<Response>, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fn();
      if (response.status !== 429) return response;
      
      if (attempt === maxRetries) return response;
      
      const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
      console.log(`Rate limited, waiting ${delay}ms before retry ${attempt}/${maxRetries}`);
      await new Promise(resolve => setTimeout(resolve, delay));
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      const delay = 1000 * attempt;
      console.log(`Request failed, retrying in ${delay}ms (${attempt}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries exceeded');
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const traceId = generateTraceId();
  console.log(`[${traceId}] ========== INICIANDO TESTE TIDIO ==========`);
  console.log(`[${traceId}] Request method: ${req.method}`);
  console.log(`[${traceId}] Request URL: ${req.url}`);
  console.log(`[${traceId}] Headers: ${JSON.stringify(Object.fromEntries(req.headers))}`);

  try {
    // Diagnóstico detalhado de secrets
    console.log(`[${traceId}] Verificando variáveis de ambiente...`);
    const clientId = Deno.env.get('TIDIO_CLIENT_ID');
    const clientSecret = Deno.env.get('TIDIO_CLIENT_SECRET');
    
    console.log(`[${traceId}] Environment variables check:`);
    console.log(`[${traceId}] - TIDIO_CLIENT_ID: ${clientId ? `EXISTS (${clientId.length} chars, starts with '${clientId.substring(0, 3)}')` : 'MISSING'}`);
    console.log(`[${traceId}] - TIDIO_CLIENT_SECRET: ${clientSecret ? `EXISTS (${clientSecret.length} chars, starts with '${clientSecret.substring(0, 3)}')` : 'MISSING'}`);
    
    // Check available environment variables (for debugging)
    const envVars = Object.keys(Deno.env.toObject()).filter(key => key.includes('TIDIO'));
    console.log(`[${traceId}] Available TIDIO env vars: ${envVars.join(', ')}`);
    
    if (!clientId || !clientSecret) {
      const missingSecrets = [];
      if (!clientId) missingSecrets.push('TIDIO_CLIENT_ID');
      if (!clientSecret) missingSecrets.push('TIDIO_CLIENT_SECRET');
      
      console.error(`[${traceId}] ❌ ERRO: Secrets ausentes: ${missingSecrets.join(', ')}`);
      return new Response(JSON.stringify({ 
        success: false,
        error: `Credenciais Tidio não configuradas no Supabase`,
        details: `Para resolver: vá para 'Edge Functions Secrets' no painel do Supabase e adicione os secrets: ${missingSecrets.join(', ')}`,
        diagnostic: {
          missing_secrets: missingSecrets,
          available_env_vars: envVars,
          environment_check: 'FAILED',
          action_required: 'ADD_SECRETS_TO_SUPABASE'
        },
        trace_id: traceId
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validação detalhada de formato
    console.log(`[${traceId}] Validando formato das credenciais...`);
    try {
      validateCredentials(clientId, clientSecret);
      console.log(`[${traceId}] ✅ Validação de formato: APROVADA`);
    } catch (validationError) {
      console.error(`[${traceId}] ❌ Validação de formato: REPROVADA - ${validationError.message}`);
      return new Response(JSON.stringify({ 
        success: false,
        error: validationError.message,
        details: 'Verifique se você está usando credenciais do tipo OpenAPI (não Chat API)',
        diagnostic: {
          client_id_format: clientId?.startsWith('ci_') ? 'VALID' : `INVALID (starts with '${clientId?.substring(0, 3)}')`,
          client_secret_format: clientSecret?.startsWith('cs_') ? 'VALID' : `INVALID (starts with '${clientSecret?.substring(0, 3)}')`,
          validation_error: validationError.message,
          expected_format: 'OpenAPI credentials starting with ci_ and cs_'
        },
        trace_id: traceId
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`[${traceId}] Preparando requisição para Tidio API...`);
    console.log(`[${traceId}] - Endpoint: https://api.tidio.com/operators`);
    console.log(`[${traceId}] - Method: GET`);
    console.log(`[${traceId}] - Auth: Basic ${clientId.substring(0, 5)}...`);
    
    // Debug das credenciais (formato mascarado para segurança)
    const authString = `${clientId}:${clientSecret}`;
    const encodedAuth = btoa(authString);
    console.log(`[${traceId}] - Credenciais formatadas para Basic Auth:`);
    console.log(`[${traceId}]   * Client ID length: ${clientId.length}`);
    console.log(`[${traceId}]   * Client Secret length: ${clientSecret.length}`);
    console.log(`[${traceId}]   * Auth string length: ${authString.length}`);
    console.log(`[${traceId}]   * Encoded auth length: ${encodedAuth.length}`);
    console.log(`[${traceId}]   * Encoded starts with: ${encodedAuth.substring(0, 10)}...`);

    // Test connection with Tidio API using retry logic
    const requestHeaders = {
      'Authorization': `Basic ${encodedAuth}`,
      'Accept': 'application/json; version=1',
      'User-Agent': 'Luft-Bikes-Integration/2.0',
      'Content-Type': 'application/json',
    };
    
    console.log(`[${traceId}] - Headers sendo enviados:`, Object.keys(requestHeaders));
    
    const response = await retryWithBackoff(() => 
      fetch('https://api.tidio.com/operators', {
        method: 'GET',
        headers: requestHeaders
      })
    );

    console.log(`[${traceId}] 📡 Resposta da Tidio API recebida:`);
    console.log(`[${traceId}] - Status: ${response.status} ${response.statusText}`);
    console.log(`[${traceId}] - Headers: ${JSON.stringify(Object.fromEntries(response.headers))}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${traceId}] ❌ Tidio API error details:`, {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
        headers: Object.fromEntries(response.headers)
      });
      
      let errorMessage = 'Falha na conexão com Tidio';
      let details = '';
      let diagnostic = {
        api_status: response.status,
        api_response: errorText,
        credentials_sent: true,
        response_headers: Object.fromEntries(response.headers)
      };

      if (response.status === 401) {
        // Detectar se é limitação de plano ou credenciais inválidas
        const responseBody = await response.text();
        console.log(`[${traceId}] 📋 Response body for 401:`, responseBody);
        
        const isUnauthorizedHeaders = responseBody.includes('authorization headers are missing');
        const isPlanLimitation = isUnauthorizedHeaders; // Tidio retorna este erro quando plano não suporta OpenAPI
        
        if (isPlanLimitation) {
          errorMessage = 'OpenAPI não disponível no seu plano do Tidio';
          details = '🔒 LIMITAÇÃO DO PLANO TIDIO:\n\n' +
                   '• Seu plano atual (Gratuito/Lyro) não inclui acesso à OpenAPI\n' +
                   '• OpenAPI está disponível apenas nos planos Plus e Premium\n' +
                   '• O widget do Tidio ainda pode ser usado normalmente\n\n' +
                   'OPÇÕES DISPONÍVEIS:\n' +
                   '1. Fazer upgrade para o Tidio Plus/Premium para acesso completo à API\n' +
                   '2. Usar apenas o widget (funcionalidade limitada)\n' +
                   '3. Aguardar final do período trial se aplicável\n\n' +
                   '💡 Para upgrade: Tidio Dashboard → Billing → Upgrade Plan';
          diagnostic.issue = 'PLAN_LIMITATION';
          diagnostic.plan_restriction = true;
          diagnostic.available_features = ['Widget básico do Tidio'];
          diagnostic.blocked_features = ['Sincronização de conversas', 'Analytics avançados', 'API completa'];
        } else {
          errorMessage = 'Credenciais Tidio inválidas ou expiradas';
          details = 'SOLUÇÕES PARA CREDENCIAIS:\n' +
                   '1. Verifique se as credenciais são do tipo OpenAPI (não Chat API)\n' +
                   '2. Gere novas credenciais no painel do Tidio: Settings > Developer > OpenAPI\n' +
                   '3. Atualize os secrets TIDIO_CLIENT_ID e TIDIO_CLIENT_SECRET no Supabase\n' +
                   '4. Confirme se sua conta Tidio tem permissão para usar a API';
          diagnostic.issue = 'AUTHENTICATION_FAILED';
        }
        
        diagnostic.possible_causes = [
          isPlanLimitation ? 'Free/Lyro plan does not include OpenAPI access' : 'Invalid or expired credentials',
          'Wrong credential type (Chat API vs OpenAPI)',
          'Account without API access',
          'Credentials not properly encoded'
        ];
        diagnostic.next_steps = isPlanLimitation ? [
          'Upgrade to Tidio Plus or Premium plan',
          'Use widget-only functionality for now',
          'Check Tidio billing page for upgrade options'
        ] : [
          'Generate new OpenAPI credentials in Tidio dashboard',
          'Update Supabase secrets with new credentials',
          'Verify account has API access enabled'
        ];
      } else if (response.status === 429) {
        errorMessage = 'Rate limit excedido';
        details = 'Muitas requisições. Aguarde alguns minutos antes de tentar novamente.';
        diagnostic.issue = 'RATE_LIMITED';
      } else if (response.status === 403) {
        errorMessage = 'Acesso negado pela API Tidio';
        details = 'Verifique se a API está habilitada na sua conta Tidio e as credenciais têm as permissões corretas.';
        diagnostic.issue = 'API_ACCESS_DISABLED';
      } else if (response.status >= 500) {
        errorMessage = 'Erro interno do servidor Tidio';
        details = 'Problema temporário no servidor da Tidio. Tente novamente mais tarde.';
        diagnostic.issue = 'TIDIO_SERVER_ERROR';
      } else {
        errorMessage = `Erro HTTP ${response.status}`;
        details = `Resposta inesperada da API: ${response.statusText}`;
        diagnostic.issue = 'UNKNOWN_API_ERROR';
      }
      
      return new Response(JSON.stringify({ 
        success: false,
        error: errorMessage,
        details: details,
        diagnostic,
        trace_id: traceId
      }), {
        status: response.status === 429 ? 429 : 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    console.log(`[${traceId}] ✅ Conexão bem-sucedida!`);
    console.log(`[${traceId}] - Operadores encontrados: ${Array.isArray(data) ? data.length : 0}`);
    console.log(`[${traceId}] - Dados recebidos:`, JSON.stringify(data, null, 2));
    console.log(`[${traceId}] ========== TESTE CONCLUÍDO COM SUCESSO ==========`);
    
    const operatorsCount = Array.isArray(data) ? data.length : 0;
    
    return new Response(JSON.stringify({ 
      success: true,
      message: `Conexão com Tidio estabelecida com sucesso!`,
      details: `${operatorsCount} operadores encontrados. API OpenAPI funcionando corretamente.`,
      operators_count: operatorsCount,
      diagnostic: {
        credentials_valid: true,
        api_accessible: true,
        connection_successful: true,
        api_response_type: Array.isArray(data) ? 'array' : typeof data,
        test_timestamp: new Date().toISOString()
      },
      trace_id: traceId
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error(`[${traceId}] ❌ ERRO CRÍTICO:`, {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    console.log(`[${traceId}] ========== TESTE FALHOU ==========`);
    
    return new Response(JSON.stringify({ 
      success: false,
      error: 'Erro interno do servidor',
      details: `Erro ao executar teste de conexão: ${error.message}`,
      diagnostic: {
        error_type: error.name,
        error_message: error.message,
        connection_attempt: 'FAILED',
        test_timestamp: new Date().toISOString()
      },
      trace_id: traceId
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});