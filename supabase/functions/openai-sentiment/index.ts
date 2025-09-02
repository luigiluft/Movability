import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text, action = 'sentiment' } = await req.json();
    
    if (!text) {
      return new Response(JSON.stringify({ 
        error: 'Texto é obrigatório' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const openaiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiKey) {
      throw new Error('OPENAI_API_KEY não configurada');
    }

    let prompt = '';
    
    switch (action) {
      case 'sentiment':
        prompt = `Analise o sentimento da seguinte mensagem de atendimento ao cliente e responda apenas com uma das opções: "positivo", "neutro", "negativo", "urgente".

Mensagem: "${text}"

Resposta:`;
        break;
        
      case 'category':
        prompt = `Categorize a seguinte mensagem de atendimento ao cliente em uma das categorias: "vendas", "suporte", "reclamacao", "informacao", "devolucao".

Mensagem: "${text}"

Categoria:`;
        break;
        
      case 'response':
        prompt = `Gere uma resposta profissional e amigável para a seguinte mensagem de atendimento ao cliente de uma loja de bicicletas:

Mensagem do cliente: "${text}"

Resposta sugerida:`;
        break;
        
      case 'summary':
        prompt = `Resuma a seguinte conversa de atendimento ao cliente em no máximo 2 frases:

Conversa: "${text}"

Resumo:`;
        break;
        
      default:
        throw new Error('Ação não reconhecida');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { 
            role: 'system', 
            content: 'Você é um assistente especializado em análise de atendimento ao cliente para uma loja de bicicletas. Seja preciso e conciso.' 
          },
          { role: 'user', content: prompt }
        ],
        max_tokens: action === 'response' ? 300 : 100,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const result = data.choices[0].message.content.trim();

    console.log(`OpenAI ${action} analysis:`, result);

    return new Response(JSON.stringify({ 
      success: true,
      [action]: result,
      action: action
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error(`Erro na análise OpenAI:`, error);
    
    return new Response(JSON.stringify({ 
      error: 'Falha na análise OpenAI',
      details: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});