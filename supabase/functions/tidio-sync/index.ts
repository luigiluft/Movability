import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Generate trace ID for debugging
const generateTraceId = () => `tidio-sync-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Retry logic for rate limiting
const retryWithBackoff = async (fn: () => Promise<Response>, maxRetries = 3, baseDelay = 1000) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fn();
      if (response.status !== 429) {
        return response;
      }
      
      if (attempt === maxRetries) {
        throw new Error(`Rate limit exceeded after ${maxRetries} attempts`);
      }
      
      const delay = baseDelay * Math.pow(2, attempt - 1);
      console.log(`Rate limited, waiting ${delay}ms before retry ${attempt + 1}/${maxRetries}`);
      await new Promise(resolve => setTimeout(resolve, delay));
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      const delay = baseDelay * Math.pow(2, attempt - 1);
      console.log(`Error on attempt ${attempt}, retrying in ${delay}ms:`, error.message);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

// Fetch conversations with pagination
const fetchTidioConversations = async (clientId: string, clientSecret: string, traceId: string) => {
  let allConversations: any[] = [];
  let page = 1;
  const limit = 50; // Tidio default limit per page
  
  while (true) {
    console.log(`[${traceId}] Buscando página ${page} de conversas`);
    
    const response = await retryWithBackoff(async () => {
      return await fetch(`https://api.tidio.com/conversations?page=${page}&limit=${limit}`, {
        headers: {
          'X-Tidio-Openapi-Client-Id': clientId,
          'X-Tidio-Openapi-Client-Secret': clientSecret,
          'Accept': 'application/json; version=1',
          'trace-id': traceId,
        }
      });
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${traceId}] Tidio API error: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`Tidio API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const conversations = data.conversations || [];
    
    if (conversations.length === 0) {
      break; // No more conversations
    }
    
    allConversations = allConversations.concat(conversations);
    console.log(`[${traceId}] Coletadas ${conversations.length} conversas da página ${page}`);
    
    // Check if there are more pages
    if (conversations.length < limit) {
      break;
    }
    
    page++;
    
    // Add small delay between requests to respect rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return allConversations;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const traceId = generateTraceId();
  console.log(`[${traceId}] Iniciando sincronização com Tidio`);

  try {
    // Get credentials from Supabase secrets
    const clientId = Deno.env.get('TIDIO_CLIENT_ID');
    const clientSecret = Deno.env.get('TIDIO_CLIENT_SECRET');

    if (!clientId || !clientSecret) {
      console.error(`[${traceId}] Credenciais Tidio não configuradas nos secrets`);
      throw new Error('Credenciais Tidio não configuradas. Configure TIDIO_CLIENT_ID e TIDIO_CLIENT_SECRET nos secrets do Supabase.');
    }

    // Validate credential format
    if (!clientId.startsWith('ci_') || !clientSecret.startsWith('cs_')) {
      console.error(`[${traceId}] Formato inválido das credenciais`);
      throw new Error('Formato inválido das credenciais. Client ID deve começar com "ci_" e Client Secret com "cs_".');
    }

    console.log(`[${traceId}] Iniciando busca de conversas`);

    // Fetch all conversations with pagination
    const allConversations = await fetchTidioConversations(clientId, clientSecret, traceId);
    console.log(`[${traceId}] Total de conversas encontradas: ${allConversations.length}`);

    let syncedCount = 0;
    let updatedCount = 0;
    let errorCount = 0;

    // Process each conversation
    for (const conversation of allConversations) {
      try {
        // Check if conversation already exists
        const { data: existing } = await supabase
          .from('tidio_conversations')
          .select('id, updated_at')
          .eq('tidio_conversation_id', conversation.id)
          .maybeSingle();

        const conversationData = {
          tidio_conversation_id: conversation.id,
          visitor_name: conversation.visitor?.name || null,
          visitor_email: conversation.visitor?.email || null,
          visitor_phone: conversation.visitor?.phone || null,
          visitor_id: conversation.visitor?.id || null,
          status: conversation.status || 'active',
          agent_name: conversation.agent?.name || null,
          agent_email: conversation.agent?.email || null,
          last_message_at: conversation.last_message_at ? new Date(conversation.last_message_at).toISOString() : null,
          rating: conversation.rating || null,
          messages: conversation.messages || [],
          tags: conversation.tags || [],
          custom_properties: conversation.custom_properties || {},
          updated_at: new Date().toISOString()
        };

        if (existing) {
          // Update existing conversation
          const { error } = await supabase
            .from('tidio_conversations')
            .update(conversationData)
            .eq('id', existing.id);

          if (error) {
            console.error(`[${traceId}] Erro ao atualizar conversa ${conversation.id}:`, error);
            errorCount++;
          } else {
            updatedCount++;
          }
        } else {
          // Create new conversation
          const { error } = await supabase
            .from('tidio_conversations')
            .insert([{
              ...conversationData,
              created_at: conversation.created_at ? new Date(conversation.created_at).toISOString() : new Date().toISOString()
            }]);

          if (error) {
            console.error(`[${traceId}] Erro ao criar conversa ${conversation.id}:`, error);
            errorCount++;
          } else {
            syncedCount++;
          }
        }

        // Use OpenAI for sentiment analysis if enabled
        const openaiKey = Deno.env.get('OPENAI_API_KEY');
        if (openaiKey && conversation.messages?.length > 0) {
          try {
            const lastMessage = conversation.messages[conversation.messages.length - 1];
            if (lastMessage?.content && lastMessage.author === 'visitor') {
              const sentimentResponse = await supabase.functions.invoke('openai-sentiment', {
                body: { text: lastMessage.content }
              });
              
              if (sentimentResponse.data?.sentiment) {
                console.log(`[${traceId}] Sentimento analisado para conversa ${conversation.id}: ${sentimentResponse.data.sentiment}`);
              }
            }
          } catch (sentimentError) {
            console.error(`[${traceId}] Erro na análise de sentimento para conversa ${conversation.id}:`, sentimentError);
          }
        }

      } catch (convError) {
        console.error(`[${traceId}] Erro ao processar conversa ${conversation.id}:`, convError);
        errorCount++;
      }
    }

    // Update daily analytics
    const today = new Date().toISOString().split('T')[0];
    const { data: conversationsToday } = await supabase
      .from('tidio_conversations')
      .select('status, rating, created_at')
      .gte('created_at', `${today}T00:00:00`)
      .lt('created_at', `${today}T23:59:59`);

    if (conversationsToday) {
      const resolvedConversations = conversationsToday.filter(c => c.status === 'resolved');
      const ratedConversations = conversationsToday.filter(c => c.rating);
      
      const analytics = {
        date: today,
        total_conversations: conversationsToday.length,
        new_conversations: conversationsToday.filter(c => 
          new Date(c.created_at).toDateString() === new Date().toDateString()
        ).length,
        resolved_conversations: resolvedConversations.length,
        avg_response_time_minutes: 5, // TODO: Calculate actual response time
        satisfaction_rating: ratedConversations.length > 0 
          ? ratedConversations.reduce((sum, c) => sum + c.rating, 0) / ratedConversations.length 
          : 0,
        unique_visitors: conversationsToday.length, // Simplified
        updated_at: new Date().toISOString()
      };

      const { error: analyticsError } = await supabase
        .from('tidio_analytics')
        .upsert([analytics], { onConflict: 'date' });

      if (analyticsError) {
        console.error(`[${traceId}] Erro ao atualizar analytics:`, analyticsError);
      }
    }

    console.log(`[${traceId}] Sincronização concluída - Novos: ${syncedCount}, Atualizados: ${updatedCount}, Erros: ${errorCount}`);

    return new Response(JSON.stringify({ 
      success: true,
      synced: syncedCount,
      updated: updatedCount,
      errors: errorCount,
      total: syncedCount + updatedCount,
      trace_id: traceId
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error(`[${traceId}] Erro na sincronização:`, error);
    
    return new Response(JSON.stringify({ 
      success: false,
      error: 'Falha na sincronização com Tidio',
      details: error.message,
      trace_id: traceId
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});