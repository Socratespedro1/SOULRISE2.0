import { supabase, isSupabaseConfigured } from './supabase';

export interface SavedAffirmation {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
}

export interface SavedVerse {
  id: string;
  user_id: string;
  content: string;
  reference?: string;
  created_at: string;
}

export interface SavedReflection {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
}

// NOVAS INTERFACES PARA ORAÇÕES E INSIGHTS
export interface SavedPrayer {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
}

export interface SavedInsight {
  id: string;
  user_id: string;
  content: string;
  category?: string; // Ex: "Disciplina", "Foco", "Consistência"
  created_at: string;
}

/**
 * Disparar evento de atualização de progresso
 */
function dispatchProgressUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('soulrise_progress_updated'));
  }
}

/**
 * Guardar uma afirmação
 */
export async function saveAffirmation(userId: string, content: string): Promise<boolean> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    // Salvar no localStorage como fallback
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_affirmations') || '[]');
    saved.push({ id: Date.now().toString(), user_id: userId, content, created_at: new Date().toISOString() });
    localStorage.setItem('soulrise_saved_affirmations', JSON.stringify(saved));
    
    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  }

  try {
    const { error } = await supabase
      .from('saved_affirmations')
      .insert([{ user_id: userId, content }]);

    if (error) {
      console.error('Erro ao guardar afirmação:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao guardar afirmação:', error);
    return false;
  }
}

/**
 * Guardar um versículo
 */
export async function saveVerse(userId: string, content: string, reference?: string): Promise<boolean> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_verses') || '[]');
    saved.push({ id: Date.now().toString(), user_id: userId, content, reference, created_at: new Date().toISOString() });
    localStorage.setItem('soulrise_saved_verses', JSON.stringify(saved));
    
    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  }

  try {
    const { error } = await supabase
      .from('saved_verses')
      .insert([{ user_id: userId, content, reference }]);

    if (error) {
      console.error('Erro ao guardar versículo:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao guardar versículo:', error);
    return false;
  }
}

/**
 * Guardar uma reflexão
 */
export async function saveReflection(userId: string, content: string): Promise<boolean> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_reflections') || '[]');
    saved.push({ id: Date.now().toString(), user_id: userId, content, created_at: new Date().toISOString() });
    localStorage.setItem('soulrise_saved_reflections', JSON.stringify(saved));
    
    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  }

  try {
    const { error } = await supabase
      .from('saved_reflections')
      .insert([{ user_id: userId, content }]);

    if (error) {
      console.error('Erro ao guardar reflexão:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao guardar reflexão:', error);
    return false;
  }
}

/**
 * NOVA: Guardar uma oração
 */
export async function savePrayer(userId: string, content: string): Promise<boolean> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_prayers') || '[]');
    saved.push({ id: Date.now().toString(), user_id: userId, content, created_at: new Date().toISOString() });
    localStorage.setItem('soulrise_saved_prayers', JSON.stringify(saved));
    
    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  }

  try {
    const { error } = await supabase
      .from('saved_prayers')
      .insert([{ user_id: userId, content }]);

    if (error) {
      console.error('Erro ao guardar oração:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao guardar oração:', error);
    return false;
  }
}

/**
 * NOVA: Guardar um insight
 */
export async function saveInsight(userId: string, content: string, category?: string): Promise<boolean> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_insights') || '[]');
    saved.push({ id: Date.now().toString(), user_id: userId, content, category, created_at: new Date().toISOString() });
    localStorage.setItem('soulrise_saved_insights', JSON.stringify(saved));
    
    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  }

  try {
    const { error } = await supabase
      .from('saved_insights')
      .insert([{ user_id: userId, content, category }]);

    if (error) {
      console.error('Erro ao guardar insight:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao guardar insight:', error);
    return false;
  }
}

/**
 * Obter afirmações guardadas
 */
export async function getSavedAffirmations(userId: string): Promise<SavedAffirmation[]> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_affirmations') || '[]');
    return saved;
  }

  try {
    const { data, error } = await supabase
      .from('saved_affirmations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar afirmações:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Erro ao buscar afirmações:', error);
    return [];
  }
}

/**
 * Obter versículos guardados
 */
export async function getSavedVerses(userId: string): Promise<SavedVerse[]> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_verses') || '[]');
    return saved;
  }

  try {
    const { data, error } = await supabase
      .from('saved_verses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar versículos:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Erro ao buscar versículos:', error);
    return [];
  }
}

/**
 * Obter reflexões guardadas
 */
export async function getSavedReflections(userId: string): Promise<SavedReflection[]> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_reflections') || '[]');
    return saved;
  }

  try {
    const { data, error } = await supabase
      .from('saved_reflections')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar reflexões:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Erro ao buscar reflexões:', error);
    return [];
  }
}

/**
 * NOVA: Obter orações guardadas
 */
export async function getSavedPrayers(userId: string): Promise<SavedPrayer[]> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_prayers') || '[]');
    return saved;
  }

  try {
    const { data, error } = await supabase
      .from('saved_prayers')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar orações:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Erro ao buscar orações:', error);
    return [];
  }
}

/**
 * NOVA: Obter insights guardados
 */
export async function getSavedInsights(userId: string): Promise<SavedInsight[]> {
  if (!isSupabaseConfigured) {
    console.log('Supabase não configurado - usando modo offline');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_insights') || '[]');
    return saved;
  }

  try {
    const { data, error } = await supabase
      .from('saved_insights')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar insights:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Erro ao buscar insights:', error);
    return [];
  }
}

/**
 * Deletar uma afirmação
 */
export async function deleteAffirmation(userId: string, id: string): Promise<boolean> {
  if (!isSupabaseConfigured || id.startsWith('local-')) {
    console.log('Deletando do localStorage');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_affirmations') || '[]');
    const index = id.startsWith('local-') ? parseInt(id.replace('local-', '')) : saved.findIndex((item: any) => item.id === id);
    if (index >= 0) {
      saved.splice(index, 1);
      localStorage.setItem('soulrise_saved_affirmations', JSON.stringify(saved));
      
      // Disparar evento de atualização
      dispatchProgressUpdate();
      return true;
    }
    return false;
  }

  try {
    const { error } = await supabase
      .from('saved_affirmations')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      console.error('Erro ao deletar afirmação:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao deletar afirmação:', error);
    return false;
  }
}

/**
 * Deletar um versículo
 */
export async function deleteVerse(userId: string, id: string): Promise<boolean> {
  if (!isSupabaseConfigured || id.startsWith('local-')) {
    console.log('Deletando do localStorage');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_verses') || '[]');
    const index = id.startsWith('local-') ? parseInt(id.replace('local-', '')) : saved.findIndex((item: any) => item.id === id);
    if (index >= 0) {
      saved.splice(index, 1);
      localStorage.setItem('soulrise_saved_verses', JSON.stringify(saved));
      
      // Disparar evento de atualização
      dispatchProgressUpdate();
      return true;
    }
    return false;
  }

  try {
    const { error } = await supabase
      .from('saved_verses')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      console.error('Erro ao deletar versículo:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao deletar versículo:', error);
    return false;
  }
}

/**
 * Deletar uma reflexão
 */
export async function deleteReflection(userId: string, id: string): Promise<boolean> {
  if (!isSupabaseConfigured || id.startsWith('local-')) {
    console.log('Deletando do localStorage');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_reflections') || '[]');
    const index = id.startsWith('local-') ? parseInt(id.replace('local-', '')) : saved.findIndex((item: any) => item.id === id);
    if (index >= 0) {
      saved.splice(index, 1);
      localStorage.setItem('soulrise_saved_reflections', JSON.stringify(saved));
      
      // Disparar evento de atualização
      dispatchProgressUpdate();
      return true;
    }
    return false;
  }

  try {
    const { error } = await supabase
      .from('saved_reflections')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      console.error('Erro ao deletar reflexão:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao deletar reflexão:', error);
    return false;
  }
}

/**
 * NOVA: Deletar uma oração
 */
export async function deletePrayer(userId: string, id: string): Promise<boolean> {
  if (!isSupabaseConfigured || id.startsWith('local-')) {
    console.log('Deletando do localStorage');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_prayers') || '[]');
    const index = id.startsWith('local-') ? parseInt(id.replace('local-', '')) : saved.findIndex((item: any) => item.id === id);
    if (index >= 0) {
      saved.splice(index, 1);
      localStorage.setItem('soulrise_saved_prayers', JSON.stringify(saved));
      
      // Disparar evento de atualização
      dispatchProgressUpdate();
      return true;
    }
    return false;
  }

  try {
    const { error } = await supabase
      .from('saved_prayers')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      console.error('Erro ao deletar oração:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao deletar oração:', error);
    return false;
  }
}

/**
 * NOVA: Deletar um insight
 */
export async function deleteInsight(userId: string, id: string): Promise<boolean> {
  if (!isSupabaseConfigured || id.startsWith('local-')) {
    console.log('Deletando do localStorage');
    const saved = JSON.parse(localStorage.getItem('soulrise_saved_insights') || '[]');
    const index = id.startsWith('local-') ? parseInt(id.replace('local-', '')) : saved.findIndex((item: any) => item.id === id);
    if (index >= 0) {
      saved.splice(index, 1);
      localStorage.setItem('soulrise_saved_insights', JSON.stringify(saved));
      
      // Disparar evento de atualização
      dispatchProgressUpdate();
      return true;
    }
    return false;
  }

  try {
    const { error } = await supabase
      .from('saved_insights')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      console.error('Erro ao deletar insight:', error);
      return false;
    }

    // Disparar evento de atualização
    dispatchProgressUpdate();
    return true;
  } catch (error) {
    console.error('Erro ao deletar insight:', error);
    return false;
  }
}