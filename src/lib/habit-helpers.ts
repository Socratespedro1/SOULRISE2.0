/**
 * Sistema de Hábitos - SoulRise
 * Gerencia check de hábitos e atualiza o progresso automaticamente
 */

import { supabase, isSupabaseConfigured } from './supabase';
import { recordHabitCheck } from './user-progress';

export interface Habit {
  id: string;
  name: string;
  description?: string;
  category: 'spiritual' | 'personal' | 'wellness';
  isCompleted: boolean;
  completedAt?: string;
}

/**
 * Registra o check de um hábito
 */
export async function checkHabit(userId: string, habitId: string, habitName: string): Promise<boolean> {
  try {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();

    // Registrar no sistema de progresso
    await recordHabitCheck(userId, habitId);
    
    // Salvar no localStorage
    const habitsKey = `soulrise_habits_${today}`;
    const todayHabits = JSON.parse(localStorage.getItem(habitsKey) || '{}');
    todayHabits[habitId] = {
      name: habitName,
      completedAt: now
    };
    localStorage.setItem(habitsKey, JSON.stringify(todayHabits));

    // Tentar salvar no Supabase se configurado
    if (isSupabaseConfigured) {
      try {
        // Verificar se já existe check hoje
        const { data: existing } = await supabase
          .from('habit_checks')
          .select('id')
          .eq('user_id', userId)
          .eq('habit_id', habitId)
          .gte('completed_at', `${today}T00:00:00`)
          .lte('completed_at', `${today}T23:59:59`)
          .maybeSingle();

        if (!existing) {
          await supabase
            .from('habit_checks')
            .insert({
              user_id: userId,
              habit_id: habitId,
              habit_name: habitName,
              completed_at: now
            });
        }
      } catch (error) {
        // Silenciosamente falhar
        console.log('Erro ao salvar hábito no Supabase:', error);
      }
    }

    return true;
  } catch (error) {
    console.error('Erro ao registrar hábito:', error);
    return false;
  }
}

/**
 * Desfaz o check de um hábito
 */
export async function uncheckHabit(userId: string, habitId: string): Promise<boolean> {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Remover do localStorage
    const habitsKey = `soulrise_habits_${today}`;
    const todayHabits = JSON.parse(localStorage.getItem(habitsKey) || '{}');
    delete todayHabits[habitId];
    localStorage.setItem(habitsKey, JSON.stringify(todayHabits));

    // Tentar remover do Supabase se configurado
    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('habit_checks')
          .delete()
          .eq('user_id', userId)
          .eq('habit_id', habitId)
          .gte('completed_at', `${today}T00:00:00`)
          .lte('completed_at', `${today}T23:59:59`);
      } catch (error) {
        // Silenciosamente falhar
        console.log('Erro ao remover hábito do Supabase:', error);
      }
    }

    // Disparar evento de atualização
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('soulrise_progress_updated'));
    }

    return true;
  } catch (error) {
    console.error('Erro ao desfazer hábito:', error);
    return false;
  }
}

/**
 * Verifica se um hábito foi completado hoje
 */
export function isHabitCompletedToday(habitId: string): boolean {
  const today = new Date().toISOString().split('T')[0];
  const habitsKey = `soulrise_habits_${today}`;
  const todayHabits = JSON.parse(localStorage.getItem(habitsKey) || '{}');
  return !!todayHabits[habitId];
}

/**
 * Obtém todos os hábitos completados hoje
 */
export function getTodayCompletedHabits(): { [habitId: string]: { name: string; completedAt: string } } {
  const today = new Date().toISOString().split('T')[0];
  const habitsKey = `soulrise_habits_${today}`;
  return JSON.parse(localStorage.getItem(habitsKey) || '{}');
}

/**
 * Obtém estatísticas de hábitos
 */
export async function getHabitStats(userId: string, habitId: string, days: number = 30): Promise<{
  completedDays: number;
  totalDays: number;
  completionRate: number;
  currentStreak: number;
}> {
  const completedDays: string[] = [];
  
  // Verificar localStorage para os últimos dias
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const habitsKey = `soulrise_habits_${dateStr}`;
    const dayHabits = JSON.parse(localStorage.getItem(habitsKey) || '{}');
    
    if (dayHabits[habitId]) {
      completedDays.push(dateStr);
    }
  }

  // Calcular streak atual
  let currentStreak = 0;
  const today = new Date().toISOString().split('T')[0];
  let checkDate = today;
  
  for (let i = 0; i < days; i++) {
    const habitsKey = `soulrise_habits_${checkDate}`;
    const dayHabits = JSON.parse(localStorage.getItem(habitsKey) || '{}');
    
    if (dayHabits[habitId]) {
      currentStreak++;
      const prevDate = new Date(checkDate);
      prevDate.setDate(prevDate.getDate() - 1);
      checkDate = prevDate.toISOString().split('T')[0];
    } else {
      break;
    }
  }

  const completionRate = days > 0 ? (completedDays.length / days) * 100 : 0;

  return {
    completedDays: completedDays.length,
    totalDays: days,
    completionRate: Math.round(completionRate),
    currentStreak
  };
}

/**
 * Lista de hábitos padrão baseados nos objetivos do utilizador
 */
export function getDefaultHabits(goals: string[]): Habit[] {
  const allHabits: Habit[] = [
    // Hábitos Espirituais
    {
      id: 'morning_prayer',
      name: 'Oração Matinal',
      description: '5 minutos de oração ao acordar',
      category: 'spiritual',
      isCompleted: false
    },
    {
      id: 'bible_reading',
      name: 'Leitura Bíblica',
      description: 'Ler um capítulo da Bíblia',
      category: 'spiritual',
      isCompleted: false
    },
    {
      id: 'gratitude',
      name: 'Gratidão',
      description: 'Listar 3 coisas pelas quais sou grato',
      category: 'spiritual',
      isCompleted: false
    },
    
    // Hábitos Pessoais
    {
      id: 'meditation',
      name: 'Meditação',
      description: '10 minutos de meditação ou reflexão',
      category: 'personal',
      isCompleted: false
    },
    {
      id: 'journaling',
      name: 'Diário',
      description: 'Escrever pensamentos e reflexões',
      category: 'personal',
      isCompleted: false
    },
    {
      id: 'reading',
      name: 'Leitura',
      description: 'Ler pelo menos 15 minutos',
      category: 'personal',
      isCompleted: false
    },
    
    // Hábitos de Bem-estar
    {
      id: 'exercise',
      name: 'Exercício',
      description: '30 minutos de atividade física',
      category: 'wellness',
      isCompleted: false
    },
    {
      id: 'water',
      name: 'Hidratação',
      description: 'Beber pelo menos 2L de água',
      category: 'wellness',
      isCompleted: false
    },
    {
      id: 'sleep',
      name: 'Sono Adequado',
      description: 'Dormir 7-8 horas',
      category: 'wellness',
      isCompleted: false
    }
  ];

  // Filtrar hábitos baseados nos objetivos
  const relevantHabits = allHabits.filter(habit => {
    if (goals.includes('Crescimento Espiritual') && habit.category === 'spiritual') return true;
    if (goals.includes('Desenvolvimento Pessoal') && habit.category === 'personal') return true;
    if (goals.includes('Bem-estar Mental') && habit.category === 'wellness') return true;
    if (goals.includes('Disciplina e Foco') && (habit.category === 'personal' || habit.id === 'meditation')) return true;
    return false;
  });

  // Garantir pelo menos 3 hábitos
  if (relevantHabits.length < 3) {
    const remaining = allHabits.filter(h => !relevantHabits.includes(h)).slice(0, 3 - relevantHabits.length);
    relevantHabits.push(...remaining);
  }

  // Marcar como completados se já foram feitos hoje
  return relevantHabits.map(habit => ({
    ...habit,
    isCompleted: isHabitCompletedToday(habit.id)
  }));
}