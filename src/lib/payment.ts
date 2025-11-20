import { supabase, isSupabaseConfigured } from './supabase'

/**
 * Processar pagamento PIX
 */
export async function processPixPayment(userId: string, amount: number): Promise<{
  success: boolean
  pixCode?: string
  qrCode?: string
  error?: string
}> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento: gerar código PIX simulado
      const pixCode = `00020126580014br.gov.bcb.pix0136${userId}${Date.now()}520400005303986540${amount.toFixed(2)}5802BR5913CONTROLE FIN6009SAO PAULO62070503***6304`
      
      return {
        success: true,
        pixCode,
        qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(pixCode)}`
      }
    }

    // Registrar pagamento no banco
    const { data, error } = await supabase
      .from('payments')
      .insert([{
        user_id: userId,
        amount,
        payment_method: 'pix',
        status: 'pending'
      }])
      .select()
      .single()

    if (error) throw error

    // Em produção, integrar com gateway de pagamento real (Mercado Pago, PagSeguro, etc)
    const pixCode = `00020126580014br.gov.bcb.pix0136${data.id}520400005303986540${amount.toFixed(2)}5802BR5913CONTROLE FIN6009SAO PAULO62070503***6304`

    return {
      success: true,
      pixCode,
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(pixCode)}`
    }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Processar pagamento com cartão de crédito
 */
export async function processCreditCardPayment(
  userId: string,
  amount: number,
  cardData: {
    number: string
    name: string
    expiry: string
    cvv: string
  }
): Promise<{ success: boolean; transactionId?: string; error?: string }> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento: simular aprovação
      const transactionId = `CC-${Date.now()}`
      return { success: true, transactionId }
    }

    // Registrar pagamento no banco
    const { data, error } = await supabase
      .from('payments')
      .insert([{
        user_id: userId,
        amount,
        payment_method: 'credit_card',
        status: 'pending'
      }])
      .select()
      .single()

    if (error) throw error

    // Em produção, integrar com gateway de pagamento real
    // Por enquanto, simular aprovação
    const transactionId = `CC-${data.id}`

    // Atualizar status do pagamento
    await supabase
      .from('payments')
      .update({
        status: 'completed',
        transaction_id: transactionId,
        completed_at: new Date().toISOString()
      })
      .eq('id', data.id)

    return { success: true, transactionId }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Gerar boleto bancário
 */
export async function generateBoleto(userId: string, amount: number): Promise<{
  success: boolean
  boletoCode?: string
  boletoUrl?: string
  dueDate?: string
  error?: string
}> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento: gerar boleto simulado
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + 3) // Vencimento em 3 dias

      return {
        success: true,
        boletoCode: '23793.38128 60000.000001 00000.000000 1 99990000000000',
        boletoUrl: '#',
        dueDate: dueDate.toISOString()
      }
    }

    // Registrar pagamento no banco
    const { data, error } = await supabase
      .from('payments')
      .insert([{
        user_id: userId,
        amount,
        payment_method: 'boleto',
        status: 'pending'
      }])
      .select()
      .single()

    if (error) throw error

    // Em produção, integrar com gateway de pagamento real
    const dueDate = new Date()
    dueDate.setDate(dueDate.getDate() + 3)

    return {
      success: true,
      boletoCode: '23793.38128 60000.000001 00000.000000 1 99990000000000',
      boletoUrl: '#',
      dueDate: dueDate.toISOString()
    }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Ativar assinatura premium após pagamento confirmado
 */
export async function activatePremium(userId: string, months: number = 1): Promise<{
  success: boolean
  expiresAt?: string
  error?: string
}> {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      // Modo desenvolvimento
      const expiresAt = new Date()
      expiresAt.setMonth(expiresAt.getMonth() + months)
      return { success: true, expiresAt: expiresAt.toISOString() }
    }

    const expiresAt = new Date()
    expiresAt.setMonth(expiresAt.getMonth() + months)

    const { error } = await supabase
      .from('user_profiles')
      .update({
        is_premium: true,
        premium_expires_at: expiresAt.toISOString(),
        trial_ends_at: null // Remover trial ao ativar premium pago
      })
      .eq('id', userId)

    if (error) throw error

    return { success: true, expiresAt: expiresAt.toISOString() }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
