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

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Buscar configuração do Tidio
    const { data: config, error: configError } = await supabase
      .from('tidio_config')
      .select('*')
      .single();

    if (configError || !config?.client_id || !config?.client_secret) {
      throw new Error('Configuração do Tidio não encontrada ou credenciais não configuradas');
    }

    console.log('Iniciando sincronização com Tidio...');

    // Buscar conversas do Tidio
    const tidioResponse = await fetch('https://api.tidio.com/conversations', {
      headers: {
        'X-Tidio-Openapi-Client-Id': config.client_id,
        'X-Tidio-Openapi-Client-Secret': config.client_secret,
        'Accept': 'application/json; version=1',
      }
    });

    if (!tidioResponse.ok) {
      throw new Error(`Tidio API error: ${tidioResponse.status}`);
    }

    const tidioData = await tidioResponse.json();
    console.log(`Encontradas ${tidioData.conversations?.length || 0} conversas no Tidio`);

    let syncedCount = 0;
    let updatedCount = 0;

    // Processar cada conversa
    for (const conversation of tidioData.conversations || []) {
      try {
        // Verificar se a conversa já existe
        const { data: existing } = await supabase
          .from('tidio_conversations')
          .select('id, updated_at')
          .eq('tidio_conversation_id', conversation.id)
          .single();

        const conversationData = {
          tidio_conversation_id: conversation.id,
          visitor_name: conversation.visitor?.name || null,
          visitor_email: conversation.visitor?.email || null,
          visitor_phone: conversation.visitor?.phone || null,
          status: conversation.status || 'active',
          agent_name: conversation.agent?.name || null,
          agent_email: conversation.agent?.email || null,
          last_message_at: conversation.last_message_at || null,
          rating: conversation.rating || null,
          messages: JSON.stringify(conversation.messages || []),
          tags: conversation.tags || [],
          custom_properties: conversation.custom_properties || {},
          updated_at: new Date().toISOString()
        };

        if (existing) {
          // Atualizar conversa existente
          const { error } = await supabase
            .from('tidio_conversations')
            .update(conversationData)
            .eq('id', existing.id);

          if (!error) updatedCount++;
        } else {
          // Criar nova conversa
          const { error } = await supabase
            .from('tidio_conversations')
            .insert([{
              ...conversationData,
              created_at: conversation.created_at || new Date().toISOString()
            }]);

          if (!error) syncedCount++;
        }

        // Usar OpenAI para análise de sentimento se habilitado
        const openaiKey = Deno.env.get('OPENAI_API_KEY');
        if (openaiKey && conversation.messages?.length > 0) {
          try {
            const lastMessage = conversation.messages[conversation.messages.length - 1];
            if (lastMessage?.content && lastMessage.author === 'visitor') {
              const sentimentResponse = await supabase.functions.invoke('openai-sentiment', {
                body: { text: lastMessage.content }
              });
              
              if (sentimentResponse.data?.sentiment) {
                console.log(`Sentimento analisado: ${sentimentResponse.data.sentiment}`);
              }
            }
          } catch (sentimentError) {
            console.error('Erro na análise de sentimento:', sentimentError);
          }
        }

      } catch (convError) {
        console.error(`Erro ao processar conversa ${conversation.id}:`, convError);
      }
    }

    // Atualizar analytics diárias
    const today = new Date().toISOString().split('T')[0];
    const { data: conversationsToday } = await supabase
      .from('tidio_conversations')
      .select('status, rating, created_at')
      .gte('created_at', `${today}T00:00:00`)
      .lt('created_at', `${today}T23:59:59`);

    if (conversationsToday) {
      const analytics = {
        date: today,
        total_conversations: conversationsToday.length,
        new_conversations: conversationsToday.filter(c => 
          new Date(c.created_at).toDateString() === new Date().toDateString()
        ).length,
        resolved_conversations: conversationsToday.filter(c => c.status === 'resolved').length,
        avg_response_time_minutes: 5, // Mockado por enquanto
        satisfaction_rating: conversationsToday
          .filter(c => c.rating)
          .reduce((sum, c) => sum + c.rating, 0) / conversationsToday.filter(c => c.rating).length || 0,
        unique_visitors: conversationsToday.length, // Simplificado
        updated_at: new Date().toISOString()
      };

      await supabase
        .from('tidio_analytics')
        .upsert([analytics], { onConflict: 'date' });
    }

    return new Response(JSON.stringify({ 
      success: true,
      synced: syncedCount,
      updated: updatedCount,
      total: syncedCount + updatedCount
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Erro na sincronização:', error);
    
    return new Response(JSON.stringify({ 
      error: 'Falha na sincronização com Tidio',
      details: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});