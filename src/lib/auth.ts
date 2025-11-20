import { supabase, isSupabaseConfigured, UserProfile } from './supabase'

/**
 * Autenticação via OTP (One-Time Password)
 */
export async function sendOTP(phone: string): Promise<{ success: boolean; error?: string }> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento sem Supabase
      console.log('Modo desenvolvimento: OTP simulado para', phone)
      return { success: true }
    }

    // Em produção, implementar envio real de OTP via Supabase Auth ou serviço de SMS
    // Por enquanto, apenas simular
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Verificar código OTP
 */
export async function verifyOTP(phone: string, code: string): Promise<{ success: boolean; error?: string }> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento: aceitar qualquer código de 6 dígitos
      if (code.length === 6) {
        return { success: true }
      }
      return { success: false, error: 'Código inválido' }
    }

    // Em produção, verificar OTP real
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Criar perfil de usuário
 */
export async function createUserProfile(data: {
  phone: string
  name: string
  email?: string
  monthly_income: number
}): Promise<{ success: boolean; userId?: string; error?: string }> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento
      const userId = 'demo-user-' + data.phone
      return { success: true, userId }
    }

    // Calcular data de expiração do trial (7 dias)
    const trialEndsAt = new Date()
    trialEndsAt.setDate(trialEndsAt.getDate() + 7)

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .insert([{
        phone: data.phone,
        name: data.name,
        email: data.email,
        monthly_income: data.monthly_income,
        is_premium: true, // Ativar premium durante trial
        trial_ends_at: trialEndsAt.toISOString()
      }])
      .select()
      .single()

    if (error) throw error

    return { success: true, userId: profile.id }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Buscar perfil de usuário
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento: retornar perfil mock
      return {
        id: userId,
        phone: '11987654321',
        name: 'Usuário Demo',
        email: 'demo@example.com',
        monthly_income: 5000,
        is_premium: true,
        trial_ends_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error

    return data
  } catch (error) {
    console.error('Erro ao buscar perfil:', error)
    return null
  }
}

/**
 * Verificar se usuário tem premium ativo
 */
export async function checkPremiumStatus(userId: string): Promise<boolean> {
  try {
    const profile = await getUserProfile(userId)
    if (!profile) return false

    // Verificar se está no período de trial
    if (profile.trial_ends_at) {
      const trialEnd = new Date(profile.trial_ends_at)
      if (trialEnd > new Date()) {
        return true
      }
    }

    // Verificar se tem assinatura premium ativa
    if (profile.is_premium && profile.premium_expires_at) {
      const premiumEnd = new Date(profile.premium_expires_at)
      if (premiumEnd > new Date()) {
        return true
      }
    }

    return false
  } catch (error) {
    console.error('Erro ao verificar status premium:', error)
    return false
  }
}

/**
 * Calcular dias restantes do trial
 */
export function getTrialDaysRemaining(trialEndsAt?: string): number {
  if (!trialEndsAt) return 0
  
  const now = new Date()
  const trialEnd = new Date(trialEndsAt)
  const diffTime = trialEnd.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  return Math.max(0, diffDays)
}
