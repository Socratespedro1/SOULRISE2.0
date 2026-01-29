'use client';

import { useState } from 'react';
import { 
  Book, 
  ChevronRight, 
  X, 
  BookOpen, 
  User, 
  Lightbulb, 
  Lock,
  BookmarkPlus,
  BookmarkCheck,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const PREMIUM_SALES_URL = 'https://soulrise-premium.lasy.pro';

// Tipos
interface Livro {
  id: string;
  titulo: string;
  autor: string;
  categoria: string;
  emoji: string;
  descricaoCurta: string;
  ideiaPrincipal: string;
  // Conteúdo Premium (bloqueado)
  resumoPratico: string;
  comoAplicar: string;
  exercicioPratico: string;
}

// Dados dos livros
const livrosEssenciais: Livro[] = [
  // LIVROS EXISTENTES
  {
    id: 'mindset',
    titulo: 'Mindset',
    autor: 'Carol S. Dweck',
    categoria: '🧠 Mentalidade & Psicologia',
    emoji: '🧠',
    descricaoCurta: 'A psicóloga de Stanford revela como a mentalidade de crescimento pode transformar a tua vida.',
    ideiaPrincipal: 'Existem duas mentalidades: fixa (acreditas que as tuas capacidades são imutáveis) e de crescimento (acreditas que podes desenvolver as tuas capacidades). A mentalidade que escolhes determina o teu sucesso e felicidade.',
    // Premium
    resumoPratico: 'Carol Dweck demonstra através de décadas de pesquisa que pessoas com mentalidade de crescimento veem desafios como oportunidades, aprendem com críticas e persistem face a obstáculos. Já pessoas com mentalidade fixa evitam desafios, sentem-se ameaçadas pelo sucesso dos outros e desistem facilmente. A boa notícia? Podes mudar a tua mentalidade.',
    comoAplicar: '1. Identifica situações onde tens mentalidade fixa (ex: "não sou bom em matemática"). 2. Reformula para mentalidade de crescimento ("ainda não sou bom em matemática, mas posso melhorar"). 3. Celebra o esforço, não apenas resultados. 4. Vê falhas como feedback, não como definição de quem és.',
    exercicioPratico: 'Durante uma semana, sempre que te apanhares a pensar "não consigo fazer isto", adiciona a palavra "ainda" no final. "Não consigo fazer isto... ainda." Observa como esta pequena mudança afeta a tua motivação e persistência.'
  },
  {
    id: 'psicologia-dinheiro',
    titulo: 'A Psicologia do Dinheiro',
    autor: 'Morgan Housel',
    categoria: '💰 Finanças',
    emoji: '💰',
    descricaoCurta: 'Lições atemporais sobre riqueza, ganância e felicidade que vão além de números e fórmulas.',
    ideiaPrincipal: 'Sucesso financeiro não é sobre o que sabes, mas como te comportas. A tua relação com o dinheiro é moldada pelas tuas experiências únicas, e compreender isto é mais importante que qualquer estratégia de investimento.',
    // Premium
    resumoPratico: 'Morgan Housel explica que riqueza não é o que ganhas, mas o que não gastas. Pessoas ricas não são necessariamente aquelas com maiores rendimentos, mas aquelas que controlam os seus gastos e investem consistentemente. O livro desmonta mitos sobre dinheiro e mostra que comportamento vence inteligência.',
    comoAplicar: '1. Define "suficiente" - saber quando parar de perseguir mais. 2. Poupa não para algo específico, mas para ter opções no futuro. 3. Investe consistentemente, mesmo pequenas quantias. 4. Não compares a tua situação financeira com a dos outros - cada um tem a sua história. 5. Valoriza tempo e liberdade acima de símbolos de status.',
    exercicioPratico: 'Calcula quanto dinheiro precisas para te sentires "suficientemente seguro" (ex: 6 meses de despesas). Cria um plano simples para chegar lá: quanto podes poupar por mês? Automatiza essa poupança. Depois de atingires esse objetivo, decide o próximo nível de "suficiente".'
  },
  {
    id: 'habitos-atomicos',
    titulo: 'Hábitos Atómicos',
    autor: 'James Clear',
    categoria: '🔁 Hábitos & Produtividade',
    emoji: '🔁',
    descricaoCurta: 'Um guia prático para construir bons hábitos, quebrar maus hábitos e dominar pequenos comportamentos que levam a grandes resultados.',
    ideiaPrincipal: 'Mudanças pequenas e consistentes (hábitos atómicos) acumulam-se em resultados extraordinários. Melhorar 1% todos os dias resulta em ser 37 vezes melhor ao fim de um ano. Foca-te no sistema, não nos objetivos.',
    // Premium
    resumoPratico: 'James Clear apresenta um sistema de 4 leis para criar bons hábitos: 1) Torna-o óbvio (deixa pistas visuais), 2) Torna-o atraente (associa a algo que gostas), 3) Torna-o fácil (reduz fricção), 4) Torna-o satisfatório (recompensa-te imediatamente). Para quebrar maus hábitos, inverte as leis.',
    comoAplicar: '1. Identifica um hábito que queres criar. 2. Torna-o minúsculo (ex: 1 flexão, não 30). 3. Empilha-o num hábito existente (ex: "depois de escovar os dentes, faço 1 flexão"). 4. Rastreia o progresso visualmente (marca X no calendário). 5. Nunca falha dois dias seguidos. 6. Foca-te em aparecer, não em perfeição.',
    exercicioPratico: 'Escolhe UM hábito minúsculo que queres criar (ex: ler 1 página, meditar 1 minuto, beber 1 copo de água ao acordar). Faz-o todos os dias durante 30 dias, sem exceções. Não aumentes a dificuldade - o objetivo é consistência, não intensidade. Marca cada dia num calendário físico.'
  },
  {
    id: 'fazer-amigos',
    titulo: 'Como Fazer Amigos e Influenciar Pessoas',
    autor: 'Dale Carnegie',
    categoria: '❤️ Relacionamentos',
    emoji: '❤️',
    descricaoCurta: 'O clássico atemporal sobre como construir relações genuínas e influenciar pessoas de forma autêntica.',
    ideiaPrincipal: 'Podes fazer mais amigos em dois meses ao interessar-te genuinamente pelos outros do que em dois anos tentando fazer os outros interessarem-se por ti. Pessoas querem sentir-se importantes e apreciadas.',
    // Premium
    resumoPratico: 'Dale Carnegie ensina que a base de todas as relações é interesse genuíno. Princípios-chave: 1) Não critiques, condenes ou te queixes. 2) Dá apreciação honesta e sincera. 3) Desperta nos outros um desejo ardente. 4) Torna-te genuinamente interessado nas outras pessoas. 5) Sorri. 6) Lembra-te dos nomes. 7) Ouve ativamente. 8) Fala sobre os interesses da outra pessoa.',
    comoAplicar: '1. Em conversas, faz mais perguntas do que afirmações. 2. Lembra-te de detalhes que as pessoas partilham e pergunta sobre eles depois. 3. Dá elogios específicos e genuínos (não genéricos). 4. Admite erros rapidamente e com sinceridade. 5. Deixa a outra pessoa salvar a face. 6. Começa conversas difíceis com elogios sinceros.',
    exercicioPratico: 'Durante uma semana, em cada conversa que tiveres, faz pelo menos 3 perguntas genuínas sobre a outra pessoa antes de falar sobre ti. Ouve ativamente as respostas. No final da semana, reflete: como as pessoas reagiram? Como te sentiste? Que diferença notaste nas tuas relações?'
  },
  {
    id: 'poder-agora',
    titulo: 'O Poder do Agora',
    autor: 'Eckhart Tolle',
    categoria: '🙏 Espiritualidade',
    emoji: '🙏',
    descricaoCurta: 'Um guia para a iluminação espiritual através da presença consciente no momento presente.',
    ideiaPrincipal: 'O momento presente é tudo o que tens. O passado já não existe e o futuro ainda não chegou. Sofrimento vem de viver no passado (arrependimento) ou no futuro (ansiedade). Libertação vem de estar totalmente presente no agora.',
    // Premium
    resumoPratico: 'Eckhart Tolle explica que não és os teus pensamentos - és a consciência que observa os pensamentos. A mente é uma ferramenta útil, mas a maioria das pessoas está identificada com ela, criando sofrimento desnecessário. Ao aprenderes a estar presente, transcendes o ego e acedes a paz profunda. O livro oferece práticas para sair da mente e entrar no agora.',
    comoAplicar: '1. Pratica observar os teus pensamentos sem te identificares com eles ("estou a ter o pensamento de que...", não "eu sou..."). 2. Usa a respiração como âncora ao presente. 3. Faz pausas conscientes ao longo do dia - para e sente o teu corpo. 4. Aceita o momento presente como é, sem resistência. 5. Pergunta-te frequentemente: "Que problema tenho AGORA, neste momento?" (geralmente, nenhum).',
    exercicioPratico: 'Pratica "presença sensorial" durante 5 minutos por dia: senta-te confortavelmente, fecha os olhos e foca-te nas sensações do corpo. Sente o peso do corpo, a temperatura da pele, a respiração. Quando a mente vaguear (e vai vaguear), gentilmente traz a atenção de volta às sensações. Não julgues, apenas observa.'
  },
  {
    id: 'porque-dormimos',
    titulo: 'Porque Dormimos',
    autor: 'Matthew Walker',
    categoria: '🌿 Saúde & Energia',
    emoji: '🌿',
    descricaoCurta: 'A ciência revolucionária do sono e dos sonhos, explicando porque o sono é o teu superpoder mais subestimado.',
    ideiaPrincipal: 'Sono não é tempo perdido - é o pilar fundamental da saúde física, mental e emocional. Dormir menos de 7-8 horas por noite prejudica memória, criatividade, sistema imunitário, saúde mental e aumenta risco de doenças graves.',
    // Premium
    resumoPratico: 'Matthew Walker, neurocientista do sono, apresenta evidências esmagadoras: sono inadequado está ligado a Alzheimer, cancro, diabetes, obesidade, depressão e ansiedade. Mas também mostra que melhorar o sono melhora dramaticamente aprendizagem, criatividade, tomada de decisões e saúde geral. O livro desmonta o mito de que "dormir é para fracos" e mostra que dormir bem é a base de alta performance.',
    comoAplicar: '1. Prioriza 7-9 horas de sono (não negociável). 2. Mantém horários consistentes (mesmo aos fins de semana). 3. Escurece o quarto completamente. 4. Mantém temperatura fresca (18-19°C ideal). 5. Evita ecrãs 1h antes de dormir (luz azul suprime melatonina). 6. Evita cafeína após 14h. 7. Evita álcool (fragmenta o sono). 8. Cria ritual de descompressão antes de dormir.',
    exercicioPratico: 'Durante 2 semanas, compromete-te a dormir 8 horas por noite. Define alarme para ir para a cama (não apenas para acordar). Cria um ritual de 30 minutos antes de dormir: sem ecrãs, luz baixa, atividade relaxante (ler, meditar, alongar). Regista como te sentes: energia, humor, foco, criatividade. Compara com as semanas anteriores.'
  },

  // NOVOS LIVROS ADICIONADOS
  // 🧠 Mentalidade & Psicologia
  {
    id: 'torna-te-naquilo-que-es',
    titulo: 'Torna-te naquilo que és',
    autor: 'Friedrich Nietzsche',
    categoria: '🧠 Mentalidade & Psicologia',
    emoji: '🧠',
    descricaoCurta: 'A filosofia de Nietzsche sobre autenticidade, autoconhecimento e a coragem de viver segundo os teus próprios valores.',
    ideiaPrincipal: 'Tornar-te quem realmente és exige coragem para questionar tudo o que te foi ensinado, rejeitar conformidade social e criar os teus próprios valores. Não imites - cria. Não sigas - lidera a tua própria vida.',
    // Premium
    resumoPratico: 'Nietzsche desafia-te a questionar todas as crenças herdadas da sociedade, religião e família. Tornar-te quem és significa descobrir os teus valores autênticos, não os impostos. Requer destruir falsas identidades, enfrentar o vazio e reconstruir-te conscientemente. É um processo doloroso mas libertador.',
    comoAplicar: '1. Questiona cada crença que tens: "Isto é realmente meu ou foi-me imposto?" 2. Identifica áreas onde ages por obrigação social, não por escolha. 3. Experimenta viver contra expectativas externas em pequenas áreas. 4. Define os TEUS valores, não os da sociedade. 5. Age de acordo com esses valores, mesmo quando difícil.',
    exercicioPratico: 'Escreve: "Se ninguém me julgasse, como viveria diferente?" Lista 5 mudanças. Escolhe UMA e implementa-a esta semana. Observa o desconforto - é sinal de que estás a tornar-te mais autêntico.'
  },
  {
    id: 'homem-que-sabe-pensar',
    titulo: 'O homem que sabe pensar',
    autor: 'Edward de Bono',
    categoria: '🧠 Mentalidade & Psicologia',
    emoji: '🧠',
    descricaoCurta: 'Técnicas práticas de pensamento lateral e criativo para resolver problemas de formas inovadoras.',
    ideiaPrincipal: 'Pensamento não é apenas lógica. Pensamento lateral permite-te sair de padrões mentais rígidos e encontrar soluções criativas. Podes treinar a tua mente para pensar de formas mais eficazes.',
    // Premium
    resumoPratico: 'Edward de Bono introduz o conceito de "pensamento lateral" - a capacidade de pensar fora dos padrões estabelecidos. Enquanto pensamento vertical é lógico e sequencial, pensamento lateral é criativo e disruptivo. O livro oferece técnicas práticas para quebrar padrões mentais e gerar ideias inovadoras.',
    comoAplicar: '1. Técnica da Provocação: faz afirmações absurdas sobre um problema e explora-as. 2. Inversão: inverte o problema ("como posso PIORAR isto?"). 3. Entrada Aleatória: usa palavra aleatória para gerar novas conexões. 4. Desafio: questiona "porquê?" em cada suposição. 5. Alternativas: força-te a gerar 5 soluções diferentes antes de escolher.',
    exercicioPratico: 'Escolhe um problema atual. Aplica a técnica da inversão: "Como posso garantir que este problema NUNCA seja resolvido?" Lista 5 formas. Depois, inverte cada uma para encontrar soluções criativas.'
  },
  {
    id: 'pnl-helio-couto',
    titulo: 'PNL – Programação Neurolinguística',
    autor: 'Hélio Couto',
    categoria: '🧠 Mentalidade & Psicologia',
    emoji: '🧠',
    descricaoCurta: 'Como reprogramar a tua mente através de técnicas de PNL para alcançar objetivos e transformar comportamentos.',
    ideiaPrincipal: 'A tua mente funciona como um programa de computador. PNL ensina-te a identificar e reprogramar padrões mentais limitantes, substituindo-os por padrões que te servem.',
    // Premium
    resumoPratico: 'Hélio Couto explica PNL de forma prática: como a linguagem molda pensamento, como âncoras emocionais funcionam, como modelar excelência e como reprogramar crenças limitantes. PNL não é teoria - é um conjunto de ferramentas práticas para mudança rápida.',
    comoAplicar: '1. Ancoragem: associa estado emocional positivo a gesto físico (ex: fechar punho quando confiante). Usa a âncora quando precisares. 2. Reframing: muda o significado de eventos ("falha" → "feedback"). 3. Modelagem: identifica alguém excelente numa área e copia comportamentos específicos. 4. Swish Pattern: substitui imagem mental negativa por positiva repetidamente.',
    exercicioPratico: 'Cria uma âncora de confiança: relembra momento em que te sentiste extremamente confiante. Revive intensamente (visual, auditivo, sensações). No pico da emoção, faz gesto único (ex: tocar polegar e indicador). Repete 5 vezes. Usa a âncora antes de situações desafiantes.'
  },
  {
    id: '48-leis-poder',
    titulo: 'As 48 Leis do Poder',
    autor: 'Robert Greene',
    categoria: '🧠 Mentalidade & Psicologia',
    emoji: '🧠',
    descricaoCurta: 'Leis atemporais sobre dinâmicas de poder, estratégia e influência baseadas em 3000 anos de história.',
    ideiaPrincipal: 'Poder não é mau - é neutro. Compreender dinâmicas de poder protege-te de manipulação e permite-te navegar o mundo com mais eficácia. Ignorar poder não te torna nobre, torna-te vulnerável.',
    // Premium
    resumoPratico: 'Robert Greene destila 3000 anos de história em 48 leis sobre como poder funciona. Leis-chave: "Nunca ofusques o mestre", "Usa inimigos", "Controla as opções", "Faz os outros virem até ti", "Ganha através de ações, não argumentos". O livro é controverso mas brutalmente honesto sobre como o mundo funciona.',
    comoAplicar: '1. Lei 1 - Nunca ofusques o mestre: faz superiores sentirem-se superiores. 2. Lei 4 - Diz sempre menos que o necessário: silêncio cria poder. 3. Lei 16 - Usa ausência para aumentar respeito: não estejas sempre disponível. 4. Lei 38 - Pensa como quiseres, comporta-te como os outros: não reveles tudo. 5. Lei 48 - Assume informalidade: rigidez é fraqueza.',
    exercicioPratico: 'Durante uma semana, pratica Lei 4 (diz menos): em conversas, fala 30% menos que o normal. Ouve mais, revela menos, faz perguntas. Observa como as pessoas reagem e como te sentes mais no controlo.'
  },

  // 💰 Finanças
  {
    id: 'homem-mais-rico-babilonia',
    titulo: 'O homem mais rico da Babilónia',
    autor: 'George S. Clason',
    categoria: '💰 Finanças',
    emoji: '💰',
    descricaoCurta: 'Princípios atemporais de prosperidade financeira através de parábolas da antiga Babilónia.',
    ideiaPrincipal: 'Riqueza não vem de quanto ganhas, mas de quanto guardas e investes. Paga-te primeiro, vive abaixo das tuas possibilidades e faz o dinheiro trabalhar para ti.',
    // Premium
    resumoPratico: 'George Clason usa parábolas da Babilónia para ensinar princípios financeiros: 1) Guarda pelo menos 10% de tudo que ganhas. 2) Controla despesas - não gastes tudo que ganhas. 3) Faz o dinheiro multiplicar-se através de investimentos. 4) Protege-te de perdas. 5) Torna a tua casa um investimento rentável. 6) Garante rendimento futuro. 7) Aumenta a tua capacidade de ganhar.',
    comoAplicar: '1. Paga-te primeiro: assim que receberes, transfere 10% para poupança automaticamente. 2. Vive com 90%: ajusta estilo de vida ao que sobra. 3. Investe o que poupas: não deixes parado. 4. Aumenta rendimento: investe em aprender skills valiosas. 5. Evita dívidas de consumo: só dívida para ativos que geram rendimento.',
    exercicioPratico: 'Implementa a regra 10-20-70 este mês: 10% poupança, 20% investimentos/dívidas, 70% despesas. Se impossível, começa com 5-10-85 e aumenta gradualmente. Automatiza as transferências no dia que recebes.'
  },
  {
    id: 'ciencia-ficar-rico',
    titulo: 'A ciência de ficar rico',
    autor: 'Wallace D. Wattles',
    categoria: '💰 Finanças',
    emoji: '💰',
    descricaoCurta: 'A abordagem mental e prática para criar riqueza através de pensamento criativo e ação focada.',
    ideiaPrincipal: 'Ficar rico é uma ciência, não sorte. Há leis mentais e práticas que, quando seguidas, produzem riqueza de forma previsível. Pensamento criativo + ação focada = riqueza.',
    // Premium
    resumoPratico: 'Wallace Wattles argumenta que riqueza começa na mente. Não é sobre competir (tirar dos outros), mas criar (adicionar valor). Princípios: 1) Pensa de forma criativa, não competitiva. 2) Visualiza claramente o que queres. 3) Age no presente com propósito. 4) Faz cada ação de forma excelente. 5) Dá mais valor do que recebes. 6) Mantém gratidão constante.',
    comoAplicar: '1. Visualização diária: vê-te vivendo a vida que desejas, com detalhes. 2. Gratidão: agradece pelo que tens e pelo que está a vir. 3. Ação presente: faz hoje o que podes fazer hoje. 4. Excelência: faz cada tarefa da melhor forma possível. 5. Valor: em cada transação, dá mais do que recebes. 6. Foco: não te disperses - uma coisa de cada vez.',
    exercicioPratico: 'Durante 30 dias: 1) Manhã - 10 minutos visualizando a vida que queres. 2) Dia - faz cada tarefa com excelência total. 3) Noite - lista 5 coisas pelas quais és grato. Observa mudanças na tua energia, oportunidades e resultados.'
  },
  {
    id: 'poder-milagroso-riquezas',
    titulo: 'O poder milagroso para alcançar riquezas infinitas',
    autor: 'Joseph Murphy',
    categoria: '💰 Finanças',
    emoji: '💰',
    descricaoCurta: 'Como usar o poder do subconsciente para atrair prosperidade e abundância financeira.',
    ideiaPrincipal: 'O teu subconsciente aceita como verdade o que repetidamente lhe dizes. Programa-o para prosperidade através de afirmações, visualização e fé, e ele criará circunstâncias para manifestar riqueza.',
    // Premium
    resumoPratico: 'Joseph Murphy ensina que o subconsciente não distingue real de imaginado. Se o programares consistentemente com imagens e sentimentos de prosperidade, ele trabalhará para manifestar isso. Técnicas: afirmações antes de dormir, visualização emocional, gratidão antecipada, eliminação de crenças limitantes sobre dinheiro.',
    comoAplicar: '1. Identifica crenças limitantes sobre dinheiro ("dinheiro é mau", "ricos são gananciosos"). 2. Substitui por crenças empoderadoras ("dinheiro é ferramenta para bem", "mereço prosperidade"). 3. Antes de dormir, repete afirmações de prosperidade 10 vezes. 4. Visualiza-te usando dinheiro para bem. 5. Age como se já fosses próspero (postura, decisões, generosidade).',
    exercicioPratico: 'Cria afirmação personalizada de prosperidade (ex: "Sou um ímã para oportunidades financeiras. Dinheiro flui facilmente para mim."). Repete 10 vezes ao acordar e 10 vezes antes de dormir, com emoção. Faz durante 40 dias sem falhar. Observa mudanças em oportunidades e mentalidade.'
  },
  {
    id: 'leis-dinamicas-prosperidade',
    titulo: 'As leis dinâmicas da prosperidade',
    autor: 'Catherine Ponder',
    categoria: '💰 Finanças',
    emoji: '💰',
    descricaoCurta: 'Leis espirituais e práticas para atrair prosperidade através de pensamento próspero e ação alinhada.',
    ideiaPrincipal: 'Prosperidade é o teu direito natural. Bloqueios à prosperidade são mentais e emocionais. Remove-os através de perdão, gratidão, generosidade e pensamento próspero, e a abundância fluirá naturalmente.',
    // Premium
    resumoPratico: 'Catherine Ponder combina princípios espirituais com ação prática. Leis-chave: 1) Lei da Prosperidade - pensamento próspero atrai prosperidade. 2) Lei do Vácuo - elimina o velho para fazer espaço ao novo. 3) Lei da Generosidade - dá para receber. 4) Lei do Perdão - ressentimento bloqueia prosperidade. 5) Lei da Visualização - vê para criar.',
    comoAplicar: '1. Elimina o velho: doa/vende o que não usas - cria espaço para novo. 2. Pratica generosidade: dá 10% do que recebes (tempo, dinheiro, talento). 3. Perdoa dívidas emocionais: liberta ressentimentos sobre dinheiro. 4. Afirma prosperidade: "Sou próspero em todas as áreas." 5. Visualiza abundância: vê-te vivendo prosperamente. 6. Age próspero: trata-te como pessoa de valor.',
    exercicioPratico: 'Ritual de prosperidade semanal: 1) Elimina algo que não usas (cria vácuo). 2) Dá algo de valor a alguém (generosidade). 3) Perdoa uma dívida emocional (liberta energia). 4) Escreve cheque simbólico do universo para ti com valor desejado. 5) Agradece como se já tivesses recebido.'
  },

  // 🙏 Espiritualidade
  {
    id: 'profecia-celestina',
    titulo: 'A Profecia Celestina',
    autor: 'James Redfield',
    categoria: '🙏 Espiritualidade',
    emoji: '🙏',
    descricaoCurta: 'Uma aventura espiritual que revela nove insights para compreender sincronicidades e o propósito da vida.',
    ideiaPrincipal: 'A vida não é aleatória. Sincronicidades são mensagens guiando-te ao teu propósito. Quando prestas atenção, a vida revela-se como uma jornada espiritual significativa.',
    // Premium
    resumoPratico: 'James Redfield apresenta 9 insights através de uma história: 1) Sentir inquietação é o início do despertar. 2) Expandir consciência histórica. 3) Compreender energia universal. 4) Competição por energia cria conflito. 5) Conectar com energia divina. 6) Clarificar o passado. 7) Fluir com sincronicidades. 8) Elevar outros com energia. 9) Cultura emergente de consciência.',
    comoAplicar: '1. Presta atenção a coincidências - não são aleatórias. 2. Pergunta-te: "Que mensagem há aqui?" 3. Antes de situações importantes, define intenção e observa o que aparece. 4. Em conversas, dá energia (atenção genuína) em vez de roubar. 5. Confia no fluxo - quando algo não flui, não forces. 6. Medita para conectar com energia universal.',
    exercicioPratico: 'Durante uma semana, mantém "diário de sincronicidades": regista coincidências, encontros inesperados, pensamentos seguidos de manifestação. No fim da semana, procura padrões. Que mensagem a vida está a enviar-te?'
  },
  {
    id: 'alquimista',
    titulo: 'O Alquimista',
    autor: 'Paulo Coelho',
    categoria: '🙏 Espiritualidade',
    emoji: '🙏',
    descricaoCurta: 'A jornada de um pastor em busca do seu tesouro pessoal, ensinando sobre seguir sonhos e ouvir o coração.',
    ideiaPrincipal: 'Cada pessoa tem uma Lenda Pessoal - o propósito único que vieste cumprir. Quando segues a tua Lenda Pessoal, o universo conspira a teu favor. O tesouro está na jornada, não no destino.',
    // Premium
    resumoPratico: 'Paulo Coelho conta a história de Santiago, pastor que abandona segurança para seguir um sonho. Lições: 1) Todos têm uma Lenda Pessoal (propósito). 2) O universo ajuda quem segue o coração. 3) Medo é o maior obstáculo. 4) Aprende com a jornada. 5) Ouve os sinais. 6) O tesouro estava onde começaste, mas precisavas da jornada para valorizá-lo.',
    comoAplicar: '1. Identifica a tua Lenda Pessoal: "Se dinheiro não fosse problema, o que faria?" 2. Dá um passo, mesmo pequeno, nessa direção. 3. Presta atenção a sinais (pessoas, oportunidades, intuições). 4. Quando surgir medo, reconhece-o mas age mesmo assim. 5. Vê obstáculos como professores, não como sinais para desistir. 6. Confia no processo.',
    exercicioPratico: 'Escreve a tua Lenda Pessoal: "Vim a este mundo para..." Completa a frase. Depois: "O primeiro passo que posso dar hoje é..." Faz esse passo. Repete diariamente: "O universo conspira a meu favor."'
  },
  {
    id: 'pede-seras-atendido',
    titulo: 'Pede e serás atendido',
    autor: 'Esther e Jerry Hicks',
    categoria: '🙏 Espiritualidade',
    emoji: '🙏',
    descricaoCurta: 'Ensinamentos de Abraham sobre Lei da Atração e como criar deliberadamente a realidade que desejas.',
    ideiaPrincipal: 'És um criador deliberado da tua realidade. O que pensas e sentes atrai experiências correspondentes. Alinha pensamentos e emoções com o que desejas, e isso manifestar-se-á.',
    // Premium
    resumoPratico: 'Esther Hicks canaliza ensinamentos de Abraham sobre Lei da Atração. Princípios: 1) Pensamentos tornam-se coisas. 2) Emoções são sistema de navegação - boas emoções = alinhamento. 3) Foca no que queres, não no que não queres. 4) Não precisas saber "como" - só precisa clareza do "quê". 5) Permite (não resistas). 6) Aprecia o que tens para atrair mais.',
    comoAplicar: '1. Clarifica o que queres (específico). 2. Foca em como te sentirás ao ter isso. 3. Alinha emocionalmente: faz coisas que te fazem sentir bem. 4. Solta o "como" - confia no universo. 5. Age em oportunidades inspiradas (não forçadas). 6. Pratica gratidão pelo que tens e pelo que está a vir. 7. Ignora "realidade atual" - foca na realidade desejada.',
    exercicioPratico: 'Processo de 17 segundos: pensa num desejo e mantém foco puro (sem dúvida) durante 17 segundos. Sente a emoção de já tê-lo. Faz isto 3-4 vezes ao dia. Lei da Atração responde a 17 segundos de foco puro. Observa mudanças em 30 dias.'
  }
];

// Categorias únicas
const categorias = Array.from(new Set(livrosEssenciais.map(l => l.categoria)));

export default function LivrosEssenciaisView({ onBack }: { onBack: () => void }) {
  const [selectedLivro, setSelectedLivro] = useState<Livro | null>(null);
  const [livrosParaLer, setLivrosParaLer] = useState<Set<string>>(new Set());
  const isPremium = false;

  const toggleLivroParaLer = (livroId: string) => {
    setLivrosParaLer(prev => {
      const newSet = new Set(prev);
      if (newSet.has(livroId)) {
        newSet.delete(livroId);
      } else {
        newSet.add(livroId);
      }
      return newSet;
    });
  };

  const handlePremiumClick = () => {
    window.open(PREMIUM_SALES_URL, '_blank');
  };

  // Visualização detalhada de um livro
  if (selectedLivro) {
    return (
      <div className="max-w-3xl mx-auto pb-20 md:pb-8">
        <Button
          onClick={() => setSelectedLivro(null)}
          variant="ghost"
          className="mb-6 text-gray-600 hover:text-gray-800"
        >
          ← Voltar aos Livros
        </Button>

        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl">
          {/* Header do Livro */}
          <div className="mb-8">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-400 rounded-xl flex items-center justify-center text-3xl">
                  {selectedLivro.emoji}
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                    {selectedLivro.titulo}
                  </h1>
                  <p className="text-gray-600 flex items-center gap-2 mt-1">
                    <User className="w-4 h-4" />
                    {selectedLivro.autor}
                  </p>
                </div>
              </div>
              <button
                onClick={() => toggleLivroParaLer(selectedLivro.id)}
                className={`p-3 rounded-xl transition-all ${
                  livrosParaLer.has(selectedLivro.id)
                    ? 'bg-purple-100 text-purple-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {livrosParaLer.has(selectedLivro.id) ? (
                  <BookmarkCheck className="w-6 h-6" />
                ) : (
                  <BookmarkPlus className="w-6 h-6" />
                )}
              </button>
            </div>
            <span className="inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
              {selectedLivro.categoria}
            </span>
          </div>

          {/* Conteúdo FREE */}
          <div className="space-y-6 mb-8">
            <div>
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-lg">
                <Book className="w-5 h-5 text-purple-500" />
                Sobre o Livro
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {selectedLivro.descricaoCurta}
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-lg">
                <Lightbulb className="w-5 h-5 text-blue-600" />
                Ideia Principal
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {selectedLivro.ideiaPrincipal}
              </p>
            </div>
          </div>

          {/* Conteúdo PREMIUM (Bloqueado) */}
          <div className="border-t-2 border-gray-200 pt-8">
            <div className="relative">
              {/* Overlay de bloqueio */}
              {!isPremium && (
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/80 to-white z-10 flex items-end justify-center pb-8">
                  <div className="text-center space-y-4">
                    <p className="text-gray-700 font-medium max-w-md mx-auto px-4">
                      Este conteúdo faz parte da experiência Premium da SoulRise.<br />
                      Continua para aprofundar e aplicar este conhecimento.
                    </p>
                    <button
                      onClick={handlePremiumClick}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 px-8 rounded-xl shadow-xl transition-all duration-200 flex items-center gap-2 mx-auto"
                    >
                      <Lock className="w-5 h-5" />
                      Desbloquear Premium
                    </button>
                  </div>
                </div>
              )}

              {/* Conteúdo Premium (blur quando bloqueado) */}
              <div className={!isPremium ? 'blur-sm pointer-events-none' : ''}>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-lg">
                      <BookOpen className="w-5 h-5 text-purple-500" />
                      Resumo Prático
                    </h3>
                    <p className="text-gray-700 leading-relaxed">
                      {selectedLivro.resumoPratico}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6">
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-lg">
                      <Lightbulb className="w-5 h-5 text-purple-600" />
                      Como Aplicar na Vida Real
                    </h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {selectedLivro.comoAplicar}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6">
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-lg">
                      <Sparkles className="w-5 h-5 text-amber-600" />
                      Exercício Prático
                    </h3>
                    <p className="text-gray-700 leading-relaxed">
                      {selectedLivro.exercicioPratico}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Lista de livros por categoria
  return (
    <div className="max-w-4xl mx-auto pb-20 md:pb-8">
      <Button
        onClick={onBack}
        variant="ghost"
        className="mb-6 text-gray-600 hover:text-gray-800"
      >
        ← Voltar ao Desenvolvimento
      </Button>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
          📚 Livros Essenciais
        </h1>
        <p className="text-gray-600 text-base md:text-lg">
          Crescimento pessoal e profissional através da leitura prática
        </p>
      </div>

      {/* Info sobre conteúdo Free vs Premium */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 mb-8 border-2 border-purple-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-xl flex items-center justify-center flex-shrink-0">
            <Book className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Como funciona</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              <span className="font-semibold text-purple-700">Free:</span> Acesso a todos os livros, descrições e ideias principais.<br />
              <span className="font-semibold text-purple-700">Premium:</span> Resumos práticos, guias de aplicação e exercícios de cada livro.
            </p>
          </div>
        </div>
      </div>

      {/* Livros organizados por categoria */}
      <div className="space-y-8">
        {categorias.map((categoria) => {
          const livrosCategoria = livrosEssenciais.filter(l => l.categoria === categoria);
          
          return (
            <div key={categoria}>
              <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">
                {categoria}
              </h2>
              
              <div className="space-y-3">
                {livrosCategoria.map((livro) => (
                  <button
                    key={livro.id}
                    onClick={() => setSelectedLivro(livro)}
                    className="w-full bg-white rounded-xl p-5 border-2 border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all duration-200 text-left group"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-400 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">
                        {livro.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <h3 className="font-bold text-gray-800 text-base md:text-lg mb-1">
                              {livro.titulo}
                            </h3>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {livro.autor}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {livrosParaLer.has(livro.id) && (
                              <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-medium">
                                Quero ler
                              </span>
                            )}
                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-purple-500 transition-colors" />
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {livro.descricaoCurta}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Contador de livros para ler */}
      {livrosParaLer.size > 0 && (
        <div className="mt-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-6 text-white text-center">
          <p className="text-lg font-semibold">
            📖 {livrosParaLer.size} {livrosParaLer.size === 1 ? 'livro' : 'livros'} na tua lista "Quero ler"
          </p>
          <p className="text-sm text-purple-100 mt-2">
            Começa pelo primeiro e transforma conhecimento em ação
          </p>
        </div>
      )}
    </div>
  );
}
