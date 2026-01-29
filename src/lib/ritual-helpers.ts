/**
 * Sistema de Rituais - SoulRise
 * Gerencia a conclusão de rituais e atualiza o progresso automaticamente
 */

import { supabase, isSupabaseConfigured } from './supabase';
import { recordRitualCompletion } from './user-progress';

/**
 * Registra a conclusão de um ritual diário
 * Esta função deve ser chamada sempre que o utilizador completa um ritual
 */
export async function completeRitual(userId: string, ritualType?: string): Promise<boolean> {
  try {
    // Registrar no sistema de progresso
    await recordRitualCompletion(userId);
    
    // Tentar salvar no Supabase se configurado
    if (isSupabaseConfigured) {
      try {
        const today = new Date().toISOString().split('T')[0];
        
        // Verificar se já completou ritual hoje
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
              ritual_type: ritualType || 'daily',
              completed_at: new Date().toISOString()
            });
        }
      } catch (error) {
        // Silenciosamente falhar - o localStorage já foi atualizado
        console.log('Erro ao salvar ritual no Supabase:', error);
      }
    }

    return true;
  } catch (error) {
    console.error('Erro ao completar ritual:', error);
    return false;
  }
}

/**
 * Verifica se o utilizador já completou o ritual hoje
 */
export async function hasCompletedRitualToday(userId: string): Promise<boolean> {
  const today = new Date().toISOString().split('T')[0];
  
  // Verificar no localStorage primeiro
  const ritualsHistory = JSON.parse(localStorage.getItem('soulrise_rituals_history') || '[]');
  const todayRituals = ritualsHistory.filter((date: string) => date.startsWith(today));
  
  if (todayRituals.length > 0) {
    return true;
  }

  // Se Supabase configurado, verificar lá também
  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase
        .from('completed_rituals')
        .select('id')
        .eq('user_id', userId)
        .gte('completed_at', `${today}T00:00:00`)
        .lte('completed_at', `${today}T23:59:59`)
        .maybeSingle();

      return !!data;
    } catch (error) {
      // Silenciosamente falhar e usar dados do localStorage
      return false;
    }
  }

  return false;
}

/**
 * Obtém o histórico de rituais completados
 */
export async function getRitualHistory(userId: string, limit: number = 30): Promise<string[]> {
  // Tentar buscar do Supabase primeiro
  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase
        .from('completed_rituals')
        .select('completed_at')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false })
        .limit(limit);

      if (data && data.length > 0) {
        return data.map(ritual => ritual.completed_at);
      }
    } catch (error) {
      // Silenciosamente falhar e usar localStorage
    }
  }

  // Fallback para localStorage
  const ritualsHistory = JSON.parse(localStorage.getItem('soulrise_rituals_history') || '[]');
  return ritualsHistory.slice(0, limit);
}

/**
 * Obtém estatísticas de rituais
 */
export async function getRitualStats(userId: string): Promise<{
  totalCompleted: number;
  currentStreak: number;
  completedThisWeek: number;
  completedThisMonth: number;
}> {
  const history = await getRitualHistory(userId, 365); // Último ano
  
  if (history.length === 0) {
    return {
      totalCompleted: 0,
      currentStreak: 0,
      completedThisWeek: 0,
      completedThisMonth: 0
    };
  }

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Contar rituais por período
  const completedThisWeek = history.filter(date => date >= weekAgo).length;
  const completedThisMonth = history.filter(date => date >= monthAgo).length;

  // Calcular streak atual
  let currentStreak = 0;
  const uniqueDates = [...new Set(history.map(date => date.split('T')[0]))].sort().reverse();
  
  let checkDate = today;
  for (const date of uniqueDates) {
    if (date === checkDate) {
      currentStreak++;
      const prevDate = new Date(checkDate);
      prevDate.setDate(prevDate.getDate() - 1);
      checkDate = prevDate.toISOString().split('T')[0];
    } else {
      break;
    }
  }

  return {
    totalCompleted: history.length,
    currentStreak,
    completedThisWeek,
    completedThisMonth
  };
}