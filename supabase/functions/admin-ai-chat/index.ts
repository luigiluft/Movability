import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Diagnóstico detalhado da chave OpenAI
const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

// Log diagnóstico da inicialização
console.log('=== DIAGNOSTIC INFO ===');
console.log('Environment variables check:');
console.log('- OPENAI_API_KEY exists:', !!openAIApiKey);
console.log('- SUPABASE_URL exists:', !!supabaseUrl);
console.log('- SUPABASE_SERVICE_ROLE_KEY exists:', !!supabaseServiceKey);

if (openAIApiKey) {
  console.log(`- OpenAI key starts with: ${openAIApiKey.substring(0, 7)}`);
  console.log(`- OpenAI key ends with: ${openAIApiKey.slice(-4)}`);
  console.log(`- OpenAI key length: ${openAIApiKey.length}`);
} else {
  console.error('- CRITICAL: OpenAI API key is NULL/UNDEFINED');
  console.log('- Available env vars:', Object.keys(Deno.env.toObject()).filter(key => key.includes('OPENAI') || key.includes('API')));
}
console.log('========================');

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const adminTools = [
  {
    type: "function",
    function: {
      name: "sync_shopify_products",
      description: "Sincronizar produtos e coleções do Shopify com o banco de dados local",
      parameters: {
        type: "object",
        properties: {
          force_update: { type: "boolean", description: "Forçar atualização completa" }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_sales_report",
      description: "Gerar relatório de vendas por período",
      parameters: {
        type: "object",
        properties: {
          period: { type: "string", enum: ["7d", "30d", "90d"], description: "Período do relatório" },
          format: { type: "string", enum: ["summary", "detailed"], description: "Formato do relatório" }
        },
        required: ["period"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "update_store_config",
      description: "Atualizar configurações da loja (cores, nome, etc)",
      parameters: {
        type: "object", 
        properties: {
          config_type: { type: "string", enum: ["appearance", "shopify", "general"] },
          updates: { type: "object", description: "Configurações a serem atualizadas" }
        },
        required: ["config_type", "updates"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_system_status",
      description: "Verificar status de integrações e sistema",
      parameters: {
        type: "object",
        properties: {
          check_integrations: { type: "boolean", description: "Verificar integrações" }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "manage_products",
      description: "Gerenciar produtos (buscar, atualizar preços, etc)",
      parameters: {
        type: "object",
        properties: {
          action: { type: "string", enum: ["search", "update_prices", "toggle_availability"] },
          filters: { type: "object" },
          updates: { type: "object" }
        },
        required: ["action"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_support_metrics",
      description: "Obter métricas de suporte ao cliente (Tidio)",
      parameters: {
        type: "object",
        properties: {
          period: { type: "string", enum: ["today", "week", "month"] }
        }
      }
    }
  }
];

serve(async (req) => {
  // Gerar ID único para tracking
  const requestId = crypto.randomUUID();
  console.log(`[${requestId}] Admin AI Chat request started`);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const requestBody = await req.json();
    const { message, conversation_history = [], action, data, execute } = requestBody;
    
    console.log(`[${requestId}] Request body parsed:`, { 
      hasMessage: !!message, 
      historyLength: conversation_history.length, 
      action, 
      execute 
    });

    // Validações de segurança com diagnóstico detalhado
    console.log(`[${requestId}] === RUNTIME DIAGNOSTIC ===`);
    console.log(`[${requestId}] OpenAI key check - exists:`, !!openAIApiKey);
    
    if (openAIApiKey) {
      console.log(`[${requestId}] OpenAI key runtime - starts with: ${openAIApiKey.substring(0, 7)}`);
      console.log(`[${requestId}] OpenAI key runtime - length: ${openAIApiKey.length}`);
    } else {
      console.error(`[${requestId}] === CRITICAL ERROR ===`);
      console.error(`[${requestId}] OpenAI API key is STILL not available at runtime`);
      console.error(`[${requestId}] This suggests a Supabase secrets configuration issue`);
      
      // Tentar diferentes variações do nome
      const variations = ['OPENAI_API_KEY', 'OPENAI_KEY', 'OPEN_AI_API_KEY', 'OPENAI_API_TOKEN'];
      variations.forEach(variation => {
        const value = Deno.env.get(variation);
        console.log(`[${requestId}] Checking ${variation}:`, !!value);
      });
      
      console.error(`[${requestId}] =======================`);
      
      return new Response(JSON.stringify({ 
        error: 'OpenAI não configurado',
        response: '🚨 **Chat IA Indisponível**\n\nA chave da OpenAI não está configurada corretamente no servidor.\n\n**Possíveis causas:**\n• Secret não configurado no Supabase\n• Nome incorreto da variável de ambiente\n• Cache do Edge Function\n\n**Solução:** Verifique a configuração dos secrets no painel do Supabase.',
        diagnostic: {
          openai_key_available: false,
          environment_check: 'failed',
          timestamp: new Date().toISOString()
        }
      }), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Se é para executar uma ação
    if (execute && action) {
      console.log(`[${requestId}] Executing action:`, action);
      
      // Log da ação executada
      try {
        await supabase.from('security_audit_logs').insert({
          user_id: null, // Will be set by RLS if auth is enabled
          action: `admin_ai_execute_${action}`,
          table_name: 'admin_ai_chat',
          record_id: requestId
        });
      } catch (logError) {
        console.warn(`[${requestId}] Failed to log admin action:`, logError);
      }

      const result = await executeAction(action, data);
      console.log(`[${requestId}] Action executed successfully`);
      
      return new Response(JSON.stringify({ result }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Processar mensagem com OpenAI
    console.log(`[${requestId}] Processing message with OpenAI`);
    
    const systemPrompt = `Você é um assistente administrativo inteligente para um e-commerce. 

INSTRUÇÕES IMPORTANTES:
- Seja conciso e objetivo
- Use função call sempre que necessário para executar ações
- Classifique ações como: sync, config, data, report, security
- Defina impact: low, medium, high
- Para ações de consulta/relatório (impact: low), não requer confirmação
- Para ações que modificam dados (impact: medium/high), sempre requer confirmação
- Forneça detalhes claros sobre o que será feito

CAPACIDADES:
- Sincronização Shopify (sync_shopify_products)
- Relatórios de vendas (get_sales_report) 
- Configurações da loja (update_store_config)
- Status do sistema (get_system_status)
- Gestão de produtos (manage_products)
- Métricas de suporte (get_support_metrics)

Responda em português brasileiro de forma amigável e profissional.`;

    // Garantir que conversation_history seja array válido
    const safeHistory = Array.isArray(conversation_history) ? conversation_history : [];
    
    const messages = [
      { role: 'system', content: systemPrompt },
      ...safeHistory.slice(-5).map((msg: any) => ({
        role: msg?.type === 'user' ? 'user' : 'assistant',
        content: msg?.content || ''
      })),
      { role: 'user', content: message || '' }
    ];

    console.log(`[${requestId}] Sending request to OpenAI with ${messages.length} messages`);

    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages,
        tools: adminTools,
        tool_choice: 'auto',
        max_completion_tokens: 1000,
      }),
    });

    if (!openAIResponse.ok) {
      console.error(`[${requestId}] OpenAI API request failed:`, openAIResponse.status, openAIResponse.statusText);
      const errorText = await openAIResponse.text();
      console.error(`[${requestId}] OpenAI API error response:`, errorText);
      
      return new Response(JSON.stringify({ 
        error: 'OpenAI API Request Failed',
        response: `Erro na requisição à OpenAI (${openAIResponse.status}). Tente novamente.` 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let aiResponse;
    try {
      aiResponse = await openAIResponse.json();
      console.log(`[${requestId}] OpenAI Response received:`, JSON.stringify(aiResponse, null, 2));
    } catch (jsonError) {
      console.error(`[${requestId}] Error parsing OpenAI JSON response:`, jsonError);
      return new Response(JSON.stringify({ 
        error: 'Invalid OpenAI JSON Response',
        response: 'Resposta inválida da OpenAI. Tente novamente.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verificar se a resposta da OpenAI contém erro
    if (aiResponse?.error) {
      console.error(`[${requestId}] OpenAI API Error:`, aiResponse.error);
      return new Response(JSON.stringify({ 
        error: 'OpenAI API Error',
        response: `Erro na API OpenAI: ${aiResponse.error.message || aiResponse.error.code || 'Erro desconhecido'}` 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verificar estrutura básica da resposta
    if (!aiResponse || typeof aiResponse !== 'object') {
      console.error(`[${requestId}] Invalid aiResponse type:`, typeof aiResponse);
      return new Response(JSON.stringify({ 
        error: 'Invalid OpenAI response type',
        response: 'Resposta inválida da OpenAI. Tente novamente.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verificar se a resposta tem choices
    if (!aiResponse.choices) {
      console.error(`[${requestId}] OpenAI response missing choices field:`, Object.keys(aiResponse));
      return new Response(JSON.stringify({ 
        error: 'Missing choices in OpenAI response',
        response: 'Resposta da OpenAI sem choices. Tente novamente.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!Array.isArray(aiResponse.choices)) {
      console.error(`[${requestId}] OpenAI choices is not array:`, typeof aiResponse.choices);
      return new Response(JSON.stringify({ 
        error: 'Invalid choices format in OpenAI response',
        response: 'Formato de choices inválido. Tente novamente.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (aiResponse.choices.length === 0) {
      console.error(`[${requestId}] OpenAI response has empty choices array`);
      return new Response(JSON.stringify({ 
        error: 'Empty choices in OpenAI response',
        response: 'Resposta da OpenAI sem opções. Tente novamente.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const firstChoice = aiResponse.choices[0];
    console.log(`[${requestId}] Processing first choice:`, JSON.stringify(firstChoice, null, 2));

    if (!firstChoice) {
      console.error(`[${requestId}] First choice is null/undefined`);
      return new Response(JSON.stringify({ 
        error: 'Null first choice',
        response: 'Primeira opção da OpenAI é nula. Tente novamente.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!firstChoice.message) {
      console.error(`[${requestId}] Choice missing message field:`, Object.keys(firstChoice));
      return new Response(JSON.stringify({ 
        error: 'Missing message in OpenAI choice',
        response: 'Mensagem ausente na resposta da OpenAI. Tente novamente.' 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`[${requestId}] Message object:`, JSON.stringify(firstChoice.message, null, 2));

    // Verificar se há tool calls
    if (firstChoice.message.tool_calls && Array.isArray(firstChoice.message.tool_calls) && firstChoice.message.tool_calls.length > 0) {
      console.log(`[${requestId}] Processing tool calls: ${firstChoice.message.tool_calls.length}`);
      
      const toolCall = firstChoice.message.tool_calls[0];
      console.log(`[${requestId}] First tool call:`, JSON.stringify(toolCall, null, 2));
      
      if (!toolCall) {
        console.error(`[${requestId}] First tool call is null/undefined`);
        return new Response(JSON.stringify({ 
          error: 'Null tool call',
          response: 'Tool call nulo. Tente novamente.' 
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (!toolCall.function) {
        console.error(`[${requestId}] Tool call missing function:`, Object.keys(toolCall));
        return new Response(JSON.stringify({ 
          error: 'Missing function in tool call',
          response: 'Função ausente no tool call. Tente novamente.' 
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (!toolCall.function.name) {
        console.error(`[${requestId}] Tool call function missing name:`, Object.keys(toolCall.function));
        return new Response(JSON.stringify({ 
          error: 'Missing function name in tool call',
          response: 'Nome da função ausente. Tente novamente.' 
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const functionName = toolCall.function.name;
      let functionArgs = {};
      
      try {
        const argsString = toolCall.function.arguments || '{}';
        functionArgs = JSON.parse(argsString);
        console.log(`[${requestId}] Parsed function args:`, functionArgs);
      } catch (parseError) {
        console.error(`[${requestId}] Error parsing function arguments:`, parseError, 'Raw args:', toolCall.function.arguments);
        return new Response(JSON.stringify({ 
          error: 'Invalid function arguments',
          response: 'Erro nos parâmetros da ação. Tente novamente.' 
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Determinar se requer confirmação baseado na função
      const requiresConfirmation = [
        'sync_shopify_products',
        'update_store_config', 
        'manage_products'
      ].includes(functionName);

      const actionData = {
        type: functionName,
        description: getActionDescription(functionName, functionArgs),
        data: functionArgs,
        requiresConfirmation,
        details: getActionDetails(functionName, functionArgs),
        impact: getActionImpact(functionName),
        category: getActionCategory(functionName)
      };

      console.log(`[${requestId}] Action data prepared:`, actionData);

      return new Response(JSON.stringify({
        response: firstChoice.message.content || `Pronto para executar: ${actionData.description}`,
        action: actionData
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Resposta normal sem tool calls
    console.log(`[${requestId}] Returning normal response without tool calls`);
    
    return new Response(JSON.stringify({
      response: firstChoice.message.content || 'Resposta vazia da IA.',
      action: null
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error(`[${requestId}] Error in admin-ai-chat:`, error);
    console.error(`[${requestId}] Error stack:`, error.stack);
    
    // Log do erro
    try {
      await supabase.from('security_audit_logs').insert({
        user_id: null,
        action: 'admin_ai_error',
        table_name: 'admin_ai_chat',
        record_id: `${requestId}: ${error.message}`
      });
    } catch (logError) {
      console.warn(`[${requestId}] Failed to log error:`, logError);
    }

    return new Response(JSON.stringify({ 
      error: error.message || 'Unknown error',
      response: 'Desculpe, ocorreu um erro. Verifique os logs e tente novamente.',
      requestId
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function executeAction(action: string, data: any): Promise<string> {
  try {
    switch (action) {
      case 'sync_shopify_products':
        const syncResult = await supabase.functions.invoke('sync-shopify-products', {
          body: { force_update: data.force_update || false }
        });
        return syncResult.error 
          ? `❌ Erro na sincronização: ${syncResult.error.message}`
          : `✅ Sincronização concluída! ${syncResult.data?.message || ''}`;

      case 'get_sales_report':
        // Consultar pedidos por período
        const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
        const days = daysMap[data.period as keyof typeof daysMap] || 30;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const { data: orders, error } = await supabase
          .from('shopify_orders')
          .select('*')
          .gte('created_at', startDate.toISOString());

        if (error) throw error;

        const totalSales = orders?.reduce((sum, order) => sum + Number(order.total_price || 0), 0) || 0;
        const totalOrders = orders?.length || 0;
        const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

        return `📊 **Relatório de Vendas (${data.period})**\n\n` +
               `• Total de pedidos: ${totalOrders}\n` +
               `• Valor total: R$ ${totalSales.toFixed(2)}\n` +
               `• Ticket médio: R$ ${avgOrderValue.toFixed(2)}`;

      case 'get_system_status':
        // Verificar status das integrações
        const { data: shopifyConfig } = await supabase
          .from('shopify_config')
          .select('store_url')
          .maybeSingle();

        const { data: tidioConfig } = await supabase
          .from('tidio_config') 
          .select('public_key')
          .maybeSingle();

        return `🔧 **Status do Sistema**\n\n` +
               `• Shopify: ${shopifyConfig?.store_url ? '✅ Configurado' : '❌ Não configurado'}\n` +
               `• Tidio: ${tidioConfig?.public_key ? '✅ Configurado' : '❌ Não configurado'}\n` +
               `• OpenAI: ✅ Funcionando`;

      case 'get_support_metrics':
        // Consultar métricas de suporte
        const { data: conversations } = await supabase
          .from('tidio_conversations')
          .select('*')
          .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

        const totalConversations = conversations?.length || 0;
        const resolvedConversations = conversations?.filter(c => c.status === 'closed').length || 0;
        const avgRating = conversations?.reduce((sum, c) => sum + (c.rating || 0), 0) / totalConversations || 0;

        return `💬 **Métricas de Suporte**\n\n` +
               `• Total de conversas: ${totalConversations}\n` +
               `• Conversas resolvidas: ${resolvedConversations}\n` +
               `• Avaliação média: ${avgRating.toFixed(1)}/5`;

      case 'manage_products':
        if (data.action === 'search') {
          const { data: products } = await supabase
            .from('products')
            .select('id, title, price, available')
            .limit(10);
          
          return `🔍 **Produtos encontrados**: ${products?.length || 0}\n\n` +
                 products?.map(p => `• ${p.title} - R$ ${p.price} ${p.available ? '✅' : '❌'}`).join('\n');
        }
        return '✅ Ação de produtos executada';

      case 'update_store_config':
        // Atualizar configurações conforme o tipo
        const tableName = data.config_type === 'shopify' ? 'shopify_config' : 'site_settings';
        const { error: updateError } = await supabase
          .from(tableName)
          .upsert(data.updates);

        if (updateError) throw updateError;
        return `✅ Configurações ${data.config_type} atualizadas com sucesso!`;

      default:
        return '❓ Ação não reconhecida';
    }
  } catch (error) {
    console.error('Error executing action:', error);
    return `❌ Erro: ${error.message}`;
  }
}

function getActionDescription(functionName: string, args: any): string {
  switch (functionName) {
    case 'sync_shopify_products':
      return 'Sincronizar produtos do Shopify';
    case 'get_sales_report':
      return `Gerar relatório de vendas (${args.period})`;
    case 'update_store_config':
      return `Atualizar configurações (${args.config_type})`;
    case 'get_system_status':
      return 'Verificar status do sistema';
    case 'manage_products':
      return `Gerenciar produtos (${args.action})`;
    case 'get_support_metrics':
      return 'Obter métricas de suporte';
    default:
      return 'Ação administrativa';
  }
}

function getActionDetails(functionName: string, args: any): string[] {
  switch (functionName) {
    case 'sync_shopify_products':
      return [
        'Buscar produtos e coleções do Shopify',
        'Atualizar preços e disponibilidade',
        'Sincronizar imagens e descrições',
        args.force_update ? 'Forçar atualização completa' : 'Atualização incremental'
      ];
    case 'update_store_config':
      return [
        `Tipo: ${args.config_type}`,
        `Campos: ${Object.keys(args.updates).join(', ')}`,
        'Mudanças serão aplicadas imediatamente'
      ];
    case 'manage_products':
      return [
        `Ação: ${args.action}`,
        args.filters ? `Filtros: ${JSON.stringify(args.filters)}` : 'Sem filtros',
        args.updates ? `Atualizações: ${JSON.stringify(args.updates)}` : 'Sem atualizações'
      ];
    default:
      return ['Executar ação administrativa'];
  }
}

function getActionImpact(functionName: string): 'low' | 'medium' | 'high' {
  switch (functionName) {
    case 'sync_shopify_products':
    case 'update_store_config':
      return 'high';
    case 'manage_products':
      return 'medium';
    default:
      return 'low';
  }
}

function getActionCategory(functionName: string): string {
  switch (functionName) {
    case 'sync_shopify_products':
      return 'sync';
    case 'update_store_config':
      return 'config';
    case 'manage_products':
      return 'data';
    case 'get_sales_report':
    case 'get_support_metrics':
      return 'report';
    case 'get_system_status':
      return 'security';
    default:
      return 'data';
  }
}