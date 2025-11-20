import { createClient } from '@supabase/supabase-js'

// Verificar se as variáveis de ambiente estão configuradas
export const isSupabaseConfigured = () => {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL && 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder-key'
  )
}

// Criar cliente Supabase apenas se configurado
let supabaseInstance: ReturnType<typeof createClient> | null = null

if (typeof window !== 'undefined') {
  // No cliente, verificar se está configurado
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  if (url && key && url.startsWith('http')) {
    try {
      supabaseInstance = createClient(url, key)
    } catch (error) {
      console.warn('⚠️ Erro ao criar cliente Supabase:', error)
    }
  }
}

// Exportar cliente (pode ser null se não configurado)
export const supabase = supabaseInstance

// Helper para verificar se pode usar o Supabase
export const canUseSupabase = () => {
  if (!supabase || !isSupabaseConfigured()) {
    console.warn('⚠️ Supabase não configurado. Configure em: Configurações → Integrações → Supabase')
    return false
  }
  return true
}

// Tipos do banco de dados
export interface UserProfile {
  id: string
  phone: string
  name: string
  email?: string
  monthly_income: number
  is_premium: boolean
  premium_expires_at?: string
  trial_ends_at?: string
  created_at: string
  updated_at: string
}

export interface Transaction {
  id: string
  user_id: string
  type: 'income' | 'expense'
  category: string
  amount: number
  description?: string
  date: string
  is_recurring: boolean
  created_at: string
}

export interface SpendingGoal {
  id: string
  user_id: string
  category: string
  limit_amount: number
  current_amount: number
  month: number
  year: number
  created_at: string
}

export interface CreditPurchase {
  id: string
  user_id: string
  description: string
  total_amount: number
  installments: number
  installment_amount: number
  current_installment: number
  purchase_date: string
  next_payment_date: string
  is_completed: boolean
  created_at: string
}

export interface Payment {
  id: string
  user_id: string
  amount: number
  payment_method: 'pix' | 'credit_card' | 'boleto'
  status: 'pending' | 'completed' | 'failed'
  transaction_id?: string
  created_at: string
  completed_at?: string
}
