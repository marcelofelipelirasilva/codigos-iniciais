import { getUserProfile, checkPremiumStatus, getTrialDaysRemaining } from './auth'

/**
 * Verificar se usuário tem acesso a funcionalidades premium
 */
export async function hasPremiumAccess(userId: string): Promise<boolean> {
  return await checkPremiumStatus(userId)
}

/**
 * Obter informações do status premium
 */
export async function getPremiumInfo(userId: string) {
  const profile = await getUserProfile(userId)
  
  if (!profile) {
    return {
      isPremium: false,
      isOnTrial: false,
      trialDaysRemaining: 0,
      expiresAt: null
    }
  }

  const isOnTrial = profile.trial_ends_at ? new Date(profile.trial_ends_at) > new Date() : false
  const trialDaysRemaining = getTrialDaysRemaining(profile.trial_ends_at)
  
  return {
    isPremium: profile.is_premium,
    isOnTrial,
    trialDaysRemaining,
    expiresAt: profile.premium_expires_at || profile.trial_ends_at
  }
}

/**
 * Funcionalidades disponíveis no plano Premium
 */
export const PREMIUM_FEATURES = {
  SPENDING_GOALS: {
    name: 'Metas de Gastos',
    description: 'Defina limites de gastos por categoria e acompanhe seu progresso em tempo real',
    icon: 'Target'
  },
  CREDIT_TRACKING: {
    name: 'Controle de Crédito',
    description: 'Gerencie compras parceladas e receba alertas de vencimento',
    icon: 'CreditCard'
  },
  ADVANCED_ANALYTICS: {
    name: 'Análises Avançadas',
    description: 'Gráficos detalhados e insights sobre seus hábitos financeiros',
    icon: 'TrendingUp'
  },
  RECURRING_TRANSACTIONS: {
    name: 'Transações Recorrentes',
    description: 'Automatize lançamentos mensais como salário, aluguel e contas fixas',
    icon: 'Repeat'
  },
  EXPORT_DATA: {
    name: 'Exportar Dados',
    description: 'Exporte seus dados financeiros em diversos formatos (CSV, PDF, Excel)',
    icon: 'Download'
  },
  UNLIMITED_CATEGORIES: {
    name: 'Categorias Ilimitadas',
    description: 'Crie quantas categorias personalizadas quiser para organizar melhor',
    icon: 'FolderPlus'
  }
}

/**
 * Planos disponíveis
 */
export const PREMIUM_PLANS = {
  MONTHLY: {
    id: 'monthly',
    name: 'Mensal',
    price: 19.90,
    duration: 1,
    savings: 0,
    popular: false
  },
  QUARTERLY: {
    id: 'quarterly',
    name: 'Trimestral',
    price: 49.90,
    duration: 3,
    savings: 10,
    popular: false
  },
  ANNUAL: {
    id: 'annual',
    name: 'Anual',
    price: 149.90,
    duration: 12,
    savings: 37,
    popular: true
  }
}

/**
 * Calcular economia de um plano
 */
export function calculateSavings(planId: keyof typeof PREMIUM_PLANS): number {
  const plan = PREMIUM_PLANS[planId]
  const monthlyPrice = PREMIUM_PLANS.MONTHLY.price
  const totalMonthlyPrice = monthlyPrice * plan.duration
  const savings = totalMonthlyPrice - plan.price
  
  return Math.round(savings * 100) / 100
}

/**
 * Verificar se funcionalidade requer premium
 */
export function requiresPremium(feature: keyof typeof PREMIUM_FEATURES): boolean {
  return true // Todas as funcionalidades listadas requerem premium
}
