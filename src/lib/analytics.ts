import { supabase, isSupabaseConfigured, Transaction, SpendingGoal, CreditPurchase } from './supabase'

/**
 * Buscar transações do usuário
 */
export async function getTransactions(userId: string, filters?: {
  type?: 'income' | 'expense'
  startDate?: string
  endDate?: string
  category?: string
}): Promise<Transaction[]> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento: retornar transações mock
      return [
        {
          id: '1',
          user_id: userId,
          type: 'income',
          category: 'Salário',
          amount: 5000,
          description: 'Salário mensal',
          date: new Date().toISOString().split('T')[0],
          is_recurring: true,
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          user_id: userId,
          type: 'expense',
          category: 'Alimentação',
          amount: 350,
          description: 'Supermercado',
          date: new Date().toISOString().split('T')[0],
          is_recurring: false,
          created_at: new Date().toISOString()
        }
      ]
    }

    let query = supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })

    if (filters?.type) {
      query = query.eq('type', filters.type)
    }

    if (filters?.startDate) {
      query = query.gte('date', filters.startDate)
    }

    if (filters?.endDate) {
      query = query.lte('date', filters.endDate)
    }

    if (filters?.category) {
      query = query.eq('category', filters.category)
    }

    const { data, error } = await query

    if (error) throw error

    return data || []
  } catch (error) {
    console.error('Erro ao buscar transações:', error)
    return []
  }
}

/**
 * Criar nova transação
 */
export async function createTransaction(data: {
  user_id: string
  type: 'income' | 'expense'
  category: string
  amount: number
  description?: string
  date?: string
  is_recurring?: boolean
}): Promise<{ success: boolean; transaction?: Transaction; error?: string }> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento
      return {
        success: true,
        transaction: {
          id: Date.now().toString(),
          ...data,
          date: data.date || new Date().toISOString().split('T')[0],
          is_recurring: data.is_recurring || false,
          created_at: new Date().toISOString()
        }
      }
    }

    const { data: transaction, error } = await supabase
      .from('transactions')
      .insert([{
        ...data,
        date: data.date || new Date().toISOString().split('T')[0]
      }])
      .select()
      .single()

    if (error) throw error

    return { success: true, transaction }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Calcular resumo financeiro
 */
export async function getFinancialSummary(userId: string, month?: number, year?: number) {
  const now = new Date()
  const targetMonth = month || now.getMonth() + 1
  const targetYear = year || now.getFullYear()

  const startDate = `${targetYear}-${String(targetMonth).padStart(2, '0')}-01`
  const endDate = new Date(targetYear, targetMonth, 0).toISOString().split('T')[0]

  const transactions = await getTransactions(userId, { startDate, endDate })

  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const expenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const balance = income - expenses

  // Agrupar despesas por categoria
  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount)
      return acc
    }, {} as Record<string, number>)

  return {
    income,
    expenses,
    balance,
    expensesByCategory,
    transactionCount: transactions.length
  }
}

/**
 * Buscar metas de gastos
 */
export async function getSpendingGoals(userId: string, month?: number, year?: number): Promise<SpendingGoal[]> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento: retornar metas mock
      return [
        {
          id: '1',
          user_id: userId,
          category: 'Alimentação',
          limit_amount: 800,
          current_amount: 350,
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
          created_at: new Date().toISOString()
        }
      ]
    }

    const now = new Date()
    const targetMonth = month || now.getMonth() + 1
    const targetYear = year || now.getFullYear()

    const { data, error } = await supabase
      .from('spending_goals')
      .select('*')
      .eq('user_id', userId)
      .eq('month', targetMonth)
      .eq('year', targetYear)

    if (error) throw error

    return data || []
  } catch (error) {
    console.error('Erro ao buscar metas:', error)
    return []
  }
}

/**
 * Criar ou atualizar meta de gastos
 */
export async function upsertSpendingGoal(data: {
  user_id: string
  category: string
  limit_amount: number
  month?: number
  year?: number
}): Promise<{ success: boolean; goal?: SpendingGoal; error?: string }> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento
      return {
        success: true,
        goal: {
          id: Date.now().toString(),
          ...data,
          current_amount: 0,
          month: data.month || new Date().getMonth() + 1,
          year: data.year || new Date().getFullYear(),
          created_at: new Date().toISOString()
        }
      }
    }

    const now = new Date()
    const month = data.month || now.getMonth() + 1
    const year = data.year || now.getFullYear()

    const { data: goal, error } = await supabase
      .from('spending_goals')
      .upsert([{
        user_id: data.user_id,
        category: data.category,
        limit_amount: data.limit_amount,
        month,
        year
      }], {
        onConflict: 'user_id,category,month,year'
      })
      .select()
      .single()

    if (error) throw error

    return { success: true, goal }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Buscar compras no crédito
 */
export async function getCreditPurchases(userId: string): Promise<CreditPurchase[]> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento: retornar compras mock
      return [
        {
          id: '1',
          user_id: userId,
          description: 'Notebook Dell',
          total_amount: 3600,
          installments: 12,
          installment_amount: 300,
          current_installment: 3,
          purchase_date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          next_payment_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          is_completed: false,
          created_at: new Date().toISOString()
        }
      ]
    }

    const { data, error } = await supabase
      .from('credit_purchases')
      .select('*')
      .eq('user_id', userId)
      .eq('is_completed', false)
      .order('next_payment_date', { ascending: true })

    if (error) throw error

    return data || []
  } catch (error) {
    console.error('Erro ao buscar compras no crédito:', error)
    return []
  }
}

/**
 * Criar compra no crédito
 */
export async function createCreditPurchase(data: {
  user_id: string
  description: string
  total_amount: number
  installments: number
  purchase_date?: string
}): Promise<{ success: boolean; purchase?: CreditPurchase; error?: string }> {
  try {
    const installment_amount = data.total_amount / data.installments
    const purchase_date = data.purchase_date || new Date().toISOString().split('T')[0]
    
    // Calcular próxima data de pagamento (30 dias após compra)
    const nextPaymentDate = new Date(purchase_date)
    nextPaymentDate.setDate(nextPaymentDate.getDate() + 30)

    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento
      return {
        success: true,
        purchase: {
          id: Date.now().toString(),
          user_id: data.user_id,
          description: data.description,
          total_amount: data.total_amount,
          installments: data.installments,
          installment_amount,
          current_installment: 1,
          purchase_date,
          next_payment_date: nextPaymentDate.toISOString().split('T')[0],
          is_completed: false,
          created_at: new Date().toISOString()
        }
      }
    }

    const { data: purchase, error } = await supabase
      .from('credit_purchases')
      .insert([{
        user_id: data.user_id,
        description: data.description,
        total_amount: data.total_amount,
        installments: data.installments,
        installment_amount,
        purchase_date,
        next_payment_date: nextPaymentDate.toISOString().split('T')[0]
      }])
      .select()
      .single()

    if (error) throw error

    return { success: true, purchase }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
