/**
 * Sistema Centralizado de Progresso do Utilizador - SoulRise
 * Gerencia todas as ações e atualiza automaticamente o perfil
 */

import { supabase, isSupabaseConfigured } from './supabase';

export interface UserProgress {
  userId: string;
  streakCount: number;
  bestStreak: number;
  lastActiveDate: string | null;
  activeDates: string[]; // Datas em que o utilizador entrou ou completou ações
  ritualsCompleted: number;
  todayRitualCompleted: boolean;
  habitsChecked: number;
  consistency: string;
  savedContentCounts: {
    affirmations: number;
    verses: number;
    reflections: number;
    prayers: number;
    insights: number;
  };
}

/**
 * Obtém a data de hoje no formato YYYY-MM-DD
 */
function getTodayString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

/**
 * Carrega o progresso completo do utilizador
 */
export async function loadUserProgress(userId: string): Promise<UserProgress> {
  const today = getTodayString();
  
  // Tentar carregar do Supabase primeiro
  if (isSupabaseConfigured) {
    try {
      // Buscar dados do perfil
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      // Buscar rituais completados
      const { data: rituals } = await supabase
        .from('completed_rituals')
        .select('completed_at')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false });

      // Buscar conteúdos guardados
      const { data: affirmations } = await supabase
        .from('saved_affirmations')
        .select('id')
        .eq('user_id', userId);

      const { data: verses } = await supabase
        .from('saved_verses')
        .select('id')
        .eq('user_id', userId);

      const { data: reflections } = await supabase
        .from('saved_reflections')
        .select('id')
        .eq('user_id', userId);

      const { data: prayers } = await supabase
        .from('saved_prayers')
        .select('id')
        .eq('user_id', userId);

      const { data: insights } = await supabase
        .from('saved_insights')
        .select('id')
        .eq('user_id', userId);

      // Processar datas ativas e streak
      const activeDates: string[] = [];
      let streakCount = 0;
      let bestStreak = 0;
      let todayRitualCompleted = false;

      if (rituals && rituals.length > 0) {
        // Coletar datas ativas
        rituals.forEach(ritual => {
          const date = new Date(ritual.completed_at);
          const dateStr = date.toISOString().split('T')[0];
          if (!activeDates.includes(dateStr)) {
            activeDates.push(dateStr);
          }
        });

        // Verificar se completou hoje
        const lastRitual = new Date(rituals[0].completed_at);
        const lastRitualDate = lastRitual.toISOString().split('T')[0];
        todayRitualCompleted = lastRitualDate === today;

        // Calcular streak
        let currentStreak = 0;
        let tempBestStreak = 0;
        let checkDate = new Date();
        checkDate.setHours(0, 0, 0, 0);

        for (const ritual of rituals) {
          const ritualDate = new Date(ritual.completed_at);
          ritualDate.setHours(0, 0, 0, 0);
          
          const diffDays = Math.floor((checkDate.getTime() - ritualDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (diffDays === 0 || diffDays === 1) {
            currentStreak++;
            tempBestStreak = Math.max(tempBestStreak, currentStreak);
            checkDate = ritualDate;
          } else {
            break;
          }
        }
        
        streakCount = currentStreak;
        bestStreak = tempBestStreak;
      }

      const consistency = streakCount > 0 
        ? `${streakCount} ${streakCount === 1 ? 'dia seguido' : 'dias seguidos'}`
        : 'Sem sequência ativa';

      const progress: UserProgress = {
        userId,
        streakCount,
        bestStreak,
        lastActiveDate: activeDates.length > 0 ? activeDates[0] : null,
        activeDates,
        ritualsCompleted: rituals?.length || 0,
        todayRitualCompleted,
        habitsChecked: 0, // TODO: implementar quando houver sistema de hábitos
        consistency,
        savedContentCounts: {
          affirmations: affirmations?.length || 0,
          verses: verses?.length || 0,
          reflections: reflections?.length || 0,
          prayers: prayers?.length || 0,
          insights: insights?.length || 0,
        }
      };

      // Salvar no localStorage como cache
      saveProgressToLocalStorage(progress);
      
      return progress;
    } catch (error) {
      console.log('Erro ao carregar progresso do Supabase, usando localStorage:', error);
    }
  }

  // Fallback: carregar do localStorage
  return loadProgressFromLocalStorage(userId);
}

/**
 * Marca o dia de hoje como ativo (quando o utilizador entra ou completa uma ação)
 */
export async function markTodayAsActive(userId: string): Promise<void> {
  const today = getTodayString();
  
  // Atualizar no localStorage
  const stored = localStorage.getItem('soulrise_active_dates');
  const activeDates: string[] = stored ? JSON.parse(stored) : [];
  
  if (!activeDates.includes(today)) {
    activeDates.push(today);
    localStorage.setItem('soulrise_active_dates', JSON.stringify(activeDates));
  }

  // Atualizar streak
  await updateStreak(userId);
}

/**
 * Atualiza o streak do utilizador
 */
async function updateStreak(userId: string): Promise<void> {
  const today = getTodayString();
  const stored = localStorage.getItem('soulrise_streak_data');
  
  let streakData = {
    streakCount: 0,
    lastActiveDate: null as string | null,
    bestStreak: 0
  };

  if (stored) {
    streakData = JSON.parse(stored);
  }

  // Se já atualizou hoje, não fazer nada
  if (streakData.lastActiveDate === today) {
    return;
  }

  // Calcular novo streak
  if (!streakData.lastActiveDate) {
    // Primeiro dia
    streakData.streakCount = 1;
    streakData.bestStreak = 1;
  } else {
    const lastDate = new Date(streakData.lastActiveDate);
    const todayDate = new Date(today);
    const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Dia consecutivo
      streakData.streakCount += 1;
    } else if (diffDays > 1) {
      // Perdeu o streak
      streakData.streakCount = 1;
    }

    // Atualizar best streak
    if (streakData.streakCount > streakData.bestStreak) {
      streakData.bestStreak = streakData.streakCount;
    }
  }

  streakData.lastActiveDate = today;
  localStorage.setItem('soulrise_streak_data', JSON.stringify(streakData));

  // Tentar atualizar no Supabase
  if (isSupabaseConfigured) {
    try {
      await supabase
        .from('profiles')
        .update({
          streak_count: streakData.streakCount,
          last_active_date: today,
          best_streak: streakData.bestStreak
        })
        .eq('id', userId);
    } catch (error) {
      // Silenciosamente falhar
    }
  }
}

/**
 * Registra a conclusão de um ritual
 */
export async function recordRitualCompletion(userId: string): Promise<void> {
  const today = getTodayString();
  const now = new Date().toISOString();

  // Marcar dia como ativo
  await markTodayAsActive(userId);

  // Adicionar ao histórico de rituais
  const stored = localStorage.getItem('soulrise_rituals_history');
  const history: string[] = stored ? JSON.parse(stored) : [];
  
  // Verificar se já completou hoje
  const todayRituals = history.filter(date => date.startsWith(today));
  if (todayRituals.length === 0) {
    history.unshift(now);
    localStorage.setItem('soulrise_rituals_history', JSON.stringify(history));
  }

  // Tentar salvar no Supabase
  if (isSupabaseConfigured) {
    try {
      // Verificar se já existe ritual de hoje
      const { data: existing } = await supabase
        .from('completed_rituals')
        .select('id')
        .eq('user_id', userId)
        .gte('completed_at', `${today}T00:00:00`)
        .lte('completed_at', `${today}T23:59:59`)
        .maybeSingle();

      if (!existing) {
        await supabase
          .from('completed_rituals')
          .insert({
            user_id: userId,
            completed_at: now
          });
      }
    } catch (error) {
      // Silenciosamente falhar
    }
  }

  // Disparar evento para atualizar UI
  window.dispatchEvent(new CustomEvent('soulrise_progress_updated'));
}

/**
 * Registra check de hábito
 */
export async function recordHabitCheck(userId: string, habitId: string): Promise<void> {
  await markTodayAsActive(userId);
  
  // TODO: Implementar sistema de hábitos completo
  // Por enquanto, apenas marca o dia como ativo
  
  // Disparar evento para atualizar UI
  window.dispatchEvent(new CustomEvent('soulrise_progress_updated'));
}

/**
 * Atualiza contador de conteúdos guardados
 */
export async function updateSavedContentCount(
  userId: string,
  type: 'affirmations' | 'verses' | 'reflections' | 'prayers' | 'insights',
  increment: boolean = true
): Promise<void> {
  const key = `soulrise_saved_${type}`;
  const stored = localStorage.getItem(key);
  const items = stored ? JSON.parse(stored) : [];
  
  // O contador é baseado no tamanho do array
  // Esta função é chamada automaticamente pelos helpers de conteúdo guardado
  
  // Disparar evento para atualizar UI
  window.dispatchEvent(new CustomEvent('soulrise_progress_updated'));
}

/**
 * Carrega progresso do localStorage
 */
function loadProgressFromLocalStorage(userId: string): UserProgress {
  const streakData = JSON.parse(localStorage.getItem('soulrise_streak_data') || '{"streakCount":0,"lastActiveDate":null,"bestStreak":0}');
  const activeDates = JSON.parse(localStorage.getItem('soulrise_active_dates') || '[]');
  const ritualsHistory = JSON.parse(localStorage.getItem('soulrise_rituals_history') || '[]');
  
  const today = getTodayString();
  const todayRituals = ritualsHistory.filter((date: string) => date.startsWith(today));
  
  const affirmations = JSON.parse(localStorage.getItem('soulrise_saved_affirmations') || '[]');
  const verses = JSON.parse(localStorage.getItem('soulrise_saved_verses') || '[]');
  const reflections = JSON.parse(localStorage.getItem('soulrise_saved_reflections') || '[]');
  const prayers = JSON.parse(localStorage.getItem('soulrise_saved_prayers') || '[]');
  const insights = JSON.parse(localStorage.getItem('soulrise_saved_insights') || '[]');

  const consistency = streakData.streakCount > 0 
    ? `${streakData.streakCount} ${streakData.streakCount === 1 ? 'dia seguido' : 'dias seguidos'}`
    : 'Sem sequência ativa';

  return {
    userId,
    streakCount: streakData.streakCount,
    bestStreak: streakData.bestStreak,
    lastActiveDate: streakData.lastActiveDate,
    activeDates,
    ritualsCompleted: ritualsHistory.length,
    todayRitualCompleted: todayRituals.length > 0,
    habitsChecked: 0,
    consistency,
    savedContentCounts: {
      affirmations: affirmations.length,
      verses: verses.length,
      reflections: reflections.length,
      prayers: prayers.length,
      insights: insights.length,
    }
  };
}

/**
 * Salva progresso no localStorage
 */
function saveProgressToLocalStorage(progress: UserProgress): void {
  localStorage.setItem('soulrise_streak_data', JSON.stringify({
    streakCount: progress.streakCount,
    lastActiveDate: progress.lastActiveDate,
    bestStreak: progress.bestStreak
  }));
  
  localStorage.setItem('soulrise_active_dates', JSON.stringify(progress.activeDates));
}
