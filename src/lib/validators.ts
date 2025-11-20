/**
 * Validadores de dados para segurança e integridade
 */

/**
 * Validar número de telefone brasileiro
 */
export function validatePhone(phone: string): { valid: boolean; error?: string } {
  const cleanPhone = phone.replace(/\D/g, '')
  
  if (cleanPhone.length !== 11) {
    return { valid: false, error: 'Telefone deve ter 11 dígitos (DDD + número)' }
  }

  const ddd = parseInt(cleanPhone.substring(0, 2))
  if (ddd < 11 || ddd > 99) {
    return { valid: false, error: 'DDD inválido' }
  }

  return { valid: true }
}

/**
 * Validar email
 */
export function validateEmail(email: string): { valid: boolean; error?: string } {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Email inválido' }
  }

  return { valid: true }
}

/**
 * Validar valor monetário
 */
export function validateAmount(amount: number): { valid: boolean; error?: string } {
  if (isNaN(amount) || amount < 0) {
    return { valid: false, error: 'Valor inválido' }
  }

  if (amount > 999999999.99) {
    return { valid: false, error: 'Valor muito alto' }
  }

  return { valid: true }
}

/**
 * Validar cartão de crédito (Luhn algorithm)
 */
export function validateCreditCard(cardNumber: string): { valid: boolean; error?: string } {
  const cleanNumber = cardNumber.replace(/\D/g, '')
  
  if (cleanNumber.length < 13 || cleanNumber.length > 19) {
    return { valid: false, error: 'Número de cartão inválido' }
  }

  // Algoritmo de Luhn
  let sum = 0
  let isEven = false

  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber[i])

    if (isEven) {
      digit *= 2
      if (digit > 9) {
        digit -= 9
      }
    }

    sum += digit
    isEven = !isEven
  }

  if (sum % 10 !== 0) {
    return { valid: false, error: 'Número de cartão inválido' }
  }

  return { valid: true }
}

/**
 * Validar data de validade do cartão
 */
export function validateCardExpiry(expiry: string): { valid: boolean; error?: string } {
  const [month, year] = expiry.split('/').map(s => parseInt(s))
  
  if (!month || !year || month < 1 || month > 12) {
    return { valid: false, error: 'Data de validade inválida' }
  }

  const now = new Date()
  const currentYear = now.getFullYear() % 100
  const currentMonth = now.getMonth() + 1

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, error: 'Cartão vencido' }
  }

  return { valid: true }
}

/**
 * Validar CVV
 */
export function validateCVV(cvv: string): { valid: boolean; error?: string } {
  const cleanCVV = cvv.replace(/\D/g, '')
  
  if (cleanCVV.length < 3 || cleanCVV.length > 4) {
    return { valid: false, error: 'CVV inválido' }
  }

  return { valid: true }
}

/**
 * Sanitizar string (remover caracteres perigosos)
 */
export function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remover tags HTML
    .replace(/['"]/g, '') // Remover aspas
    .trim()
}

/**
 * Validar categoria de transação
 */
export function validateCategory(category: string): { valid: boolean; error?: string } {
  const validCategories = [
    'Alimentação',
    'Transporte',
    'Moradia',
    'Saúde',
    'Educação',
    'Lazer',
    'Vestuário',
    'Salário',
    'Investimentos',
    'Outros'
  ]

  if (!validCategories.includes(category)) {
    return { valid: false, error: 'Categoria inválida' }
  }

  return { valid: true }
}

/**
 * Rate limiting simples (prevenir spam)
 */
const requestCounts = new Map<string, { count: number; resetTime: number }>()

export function checkRateLimit(identifier: string, maxRequests: number = 10, windowMs: number = 60000): boolean {
  const now = Date.now()
  const record = requestCounts.get(identifier)

  if (!record || now > record.resetTime) {
    requestCounts.set(identifier, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (record.count >= maxRequests) {
    return false
  }

  record.count++
  return true
}
