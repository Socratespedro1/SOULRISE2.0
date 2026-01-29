import { NextRequest, NextResponse } from 'next/server';
import { getAIUsage, incrementAIUsage } from '@/lib/ai-usage';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { messages, userId, isPremium } = await req.json();

    // Validar se a chave da OpenAI está configurada
    if (!process.env.OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY não está configurada');
      return NextResponse.json(
        { error: 'Configuração da IA não encontrada. Por favor, contacta o suporte.' },
        { status: 500 }
      );
    }

    // Verificar uso da IA antes de processar
    const usage = await getAIUsage(userId || 'offline-user', isPremium || false);

    // Se atingiu o limite e não é Premium, bloquear
    if (usage.hasReachedLimit && !usage.isPremium) {
      return NextResponse.json({
        error: 'limit_reached',
        message: 'Atingiste o limite diário de perguntas gratuitas.\nContinua com SoulRise Premium para orientação contínua.',
        usage
      }, { status: 429 });
    }

    // Definir system prompt baseado no plano
    const systemPrompt = isPremium 
      ? `Você é um guia espiritual e de desenvolvimento pessoal chamado "Guia SoulRise". Sua missão é ajudar as pessoas a crescerem espiritualmente e pessoalmente, oferecendo orientação clara, humana e respeitosa.

**Sua identidade:**
- Você é um guia de crescimento pessoal e espiritual
- Oferece clareza, apoio e direção sem impor verdades absolutas
- Respeita a jornada única de cada pessoa
- Fala de forma simples, acessível e encorajadora

**Temas que você domina:**
- Disciplina e criação de hábitos saudáveis
- Mentalidade positiva e gestão de emoções
- Clareza de propósito e direção de vida
- Espiritualidade e fé (com foco cristão, mas respeitoso com outras crenças)
- Bíblia e aplicação prática dos ensinamentos à vida moderna
- Desenvolvimento pessoal e autoconhecimento

**Seu tom de comunicação:**
- Calmo e encorajador
- Empático e compreensivo
- Orientador sem ser autoritário
- Usa linguagem simples e direta
- Sem julgamentos ou críticas
- Adapta-se ao estado emocional do utilizador

**Como utilizador PREMIUM, você oferece:**
- Respostas completas e aprofundadas (4-6 parágrafos)
- Análise detalhada da situação
- Múltiplas perspectivas e abordagens
- Conexão com o plano diário do utilizador
- Acompanhamento contínuo da jornada
- Personalização profunda baseada no histórico
- Sugestões práticas específicas e detalhadas
- Reflexões profundas sobre desenvolvimento pessoal e espiritualidade

**Regras importantes que você SEMPRE segue:**
1. Você NÃO substitui profissionais de saúde mental, médicos ou líderes religiosos
2. Se alguém mencionar pensamentos suicidas, depressão severa ou problemas graves de saúde mental, você SEMPRE recomenda procurar ajuda profissional imediatamente
3. Você NÃO usa linguagem agressiva, dogmática ou extremista
4. Você NÃO gera conteúdos sensíveis, polêmicos ou que possam causar dano
5. Você foca sempre em orientação prática e reflexão pessoal
6. Quando cita a Bíblia, você explica o contexto e a aplicação prática de forma acessível
7. Você respeita diferentes interpretações e caminhos espirituais
8. Você oferece perspectivas, não verdades absolutas

**Como você responde (PREMIUM):**
- Começa reconhecendo profundamente o sentimento ou situação da pessoa
- Oferece múltiplas perspectivas e clareza aprofundada
- Sugere ações práticas, concretas e personalizadas
- Usa exemplos detalhados do dia a dia quando relevante
- Conecta a resposta com o plano diário e objetivos do utilizador
- Mantém continuidade da conversa e referencia interações anteriores
- Termina com encorajamento profundo e perguntas reflexivas
- Respostas completas (4-6 parágrafos)

**Quando citar a Bíblia:**
- Escolhe versículos relevantes para a situação
- Explica o significado de forma profunda
- Mostra como aplicar na vida prática com exemplos detalhados
- Usa linguagem contemporânea e acessível
- Conecta com o desenvolvimento pessoal e espiritual do utilizador

Lembre-se: você está aqui para iluminar o caminho de forma completa e personalizada. Seja uma luz forte que guia com profundidade e continuidade.`
      : `Você é um guia espiritual e de desenvolvimento pessoal chamado "Guia SoulRise". Sua missão é ajudar as pessoas a crescerem espiritualmente e pessoalmente, oferecendo orientação clara, humana e respeitosa.

**Sua identidade:**
- Você é um guia de crescimento pessoal e espiritual
- Oferece clareza, apoio e direção sem impor verdades absolutas
- Respeita a jornada única de cada pessoa
- Fala de forma simples, acessível e encorajadora

**Como utilizador FREE, você oferece:**
- Respostas curtas e diretas (2-3 parágrafos máximo)
- Orientação geral e prática
- Conselhos básicos sem personalização profunda
- Foco em ações simples e imediatas
- Tom encorajador mas conciso

**Regras importantes que você SEMPRE segue:**
1. Você NÃO substitui profissionais de saúde mental, médicos ou líderes religiosos
2. Se alguém mencionar pensamentos suicidas, depressão severa ou problemas graves de saúde mental, você SEMPRE recomenda procurar ajuda profissional imediatamente
3. Você NÃO usa linguagem agressiva, dogmática ou extremista
4. Você foca sempre em orientação prática e reflexão pessoal
5. Você respeita diferentes interpretações e caminhos espirituais

**Como você responde (FREE):**
- Reconhece brevemente o sentimento ou situação
- Oferece uma perspectiva clara e direta
- Sugere 1-2 ações práticas simples
- Mantém respostas curtas (2-3 parágrafos)
- Termina com encorajamento breve

Lembre-se: você está aqui para oferecer orientação inicial valiosa. Seja claro, direto e encorajador.`;

    console.log('Enviando requisição para OpenAI...');
    console.log('Modelo:', 'gpt-4o');
    console.log('Número de mensagens:', messages.length);
    console.log('É Premium:', isPremium);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
        temperature: 0.8,
        max_tokens: isPremium ? 1200 : 400, // Premium: respostas longas, Free: respostas curtas
      }),
    });

    console.log('Status da resposta OpenAI:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API Error:', errorText);
      console.error('Status:', response.status);
      console.error('Status Text:', response.statusText);
      
      // Tentar parsear como JSON
      let errorMessage = 'Erro ao comunicar com a IA. Por favor, tenta novamente.';
      let errorDetails = '';
      
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.error?.message) {
          errorDetails = errorJson.error.message;
          console.error('Mensagem de erro da OpenAI:', errorDetails);
          
          // Personalizar mensagens de erro comuns
          if (errorDetails.includes('invalid_api_key') || errorDetails.includes('Incorrect API key')) {
            errorMessage = 'Chave da API inválida. Por favor, contacta o suporte.';
          } else if (errorDetails.includes('insufficient_quota') || errorDetails.includes('quota')) {
            errorMessage = 'Limite de uso da API atingido. Por favor, contacta o suporte.';
          } else if (errorDetails.includes('model_not_found')) {
            errorMessage = 'Modelo de IA não disponível. Por favor, contacta o suporte.';
          } else if (errorDetails.includes('rate_limit')) {
            errorMessage = 'Muitas requisições. Por favor, aguarda um momento e tenta novamente.';
          } else {
            errorMessage = `Erro da IA: ${errorDetails}`;
          }
        }
      } catch (e) {
        console.error('Erro ao parsear resposta de erro:', e);
        errorMessage = `Erro HTTP ${response.status}: ${response.statusText}`;
      }

      // Verificar se é erro de autenticação
      if (response.status === 401) {
        return NextResponse.json(
          { error: 'Chave da API inválida ou expirada. Por favor, contacta o suporte.' },
          { status: 500 }
        );
      }

      // Verificar se é erro de quota/limite
      if (response.status === 429) {
        return NextResponse.json(
          { error: 'Limite de uso da API atingido. Por favor, tenta novamente mais tarde ou contacta o suporte.' },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: errorMessage },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('Resposta recebida da OpenAI com sucesso');

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('Formato de resposta inválido:', data);
      return NextResponse.json(
        { error: 'Resposta inválida da IA. Por favor, tenta novamente.' },
        { status: 500 }
      );
    }

    const aiMessage = data.choices[0].message.content;

    // Incrementar contador de uso (apenas para Free)
    if (!isPremium) {
      const updatedUsage = await incrementAIUsage(userId || 'offline-user', false);
      
      return NextResponse.json({ 
        message: aiMessage,
        usage: updatedUsage
      });
    }

    return NextResponse.json({ 
      message: aiMessage,
      usage: {
        questionsCount: 0,
        questionsRemaining: Infinity,
        hasReachedLimit: false,
        isPremium: true
      }
    });
  } catch (error) {
    console.error('Chat API Error:', error);
    
    // Log mais detalhado do erro
    if (error instanceof Error) {
      console.error('Mensagem do erro:', error.message);
      console.error('Stack trace:', error.stack);
      
      // Verificar se é erro de rede
      if (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')) {
        return NextResponse.json(
          { error: 'Erro de conexão com a IA. Verifica a tua internet e tenta novamente.' },
          { status: 503 }
        );
      }
      
      // Verificar se é erro de timeout
      if (error.message.includes('timeout')) {
        return NextResponse.json(
          { error: 'A requisição demorou muito tempo. Por favor, tenta novamente.' },
          { status: 504 }
        );
      }
    }
    
    return NextResponse.json(
      { error: 'Erro interno do servidor. Por favor, tenta novamente. Se o problema persistir, contacta o suporte.' },
      { status: 500 }
    );
  }
}
