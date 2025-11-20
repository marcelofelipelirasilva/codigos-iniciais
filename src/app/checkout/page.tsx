"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { 
  ArrowLeft, 
  CreditCard, 
  Smartphone, 
  FileText, 
  Check, 
  Loader2,
  Copy,
  CheckCircle2,
  AlertCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { processPayment, PLANS, type PaymentMethod } from "@/lib/payment"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"

export default function CheckoutPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [mounted, setMounted] = useState(false)
  
  // Estados
  const [plan, setPlan] = useState<'monthly' | 'annual'>('monthly')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix')
  const [loading, setLoading] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [paymentData, setPaymentData] = useState<any>(null)
  const [copied, setCopied] = useState(false)
  
  // Dados do cartão
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  })

  useEffect(() => {
    setMounted(true)
    const planParam = searchParams.get('plan')
    if (planParam === 'annual' || planParam === 'monthly') {
      setPlan(planParam)
    }
  }, [searchParams])

  const selectedPlan = PLANS[plan]
  const userId = typeof window !== 'undefined' ? localStorage.getItem('user_id') : null

  const handlePayment = async () => {
    if (!userId) {
      alert('Você precisa estar logado para continuar')
      router.push('/login')
      return
    }

    setLoading(true)

    try {
      // Processar pagamento
      const response = await processPayment({
        amount: selectedPlan.price,
        method: paymentMethod,
        plan: plan,
        userId: userId
      })

      if (response.success) {
        setPaymentData(response)
        
        // Se for cartão de crédito, ativar premium imediatamente
        if (paymentMethod === 'credit_card') {
          await activatePremium()
          setPaymentSuccess(true)
          
          // Redirecionar após 3 segundos
          setTimeout(() => {
            router.push('/dashboard')
          }, 3000)
        } else {
          // Para PIX e Boleto, mostrar instruções
          setPaymentSuccess(true)
        }
      } else {
        alert(response.error || 'Erro ao processar pagamento')
      }
    } catch (error) {
      console.error('Erro:', error)
      alert('Erro ao processar pagamento. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const activatePremium = async () => {
    if (!userId) return

    // Salvar no localStorage
    localStorage.setItem(`premium_${userId}`, 'true')
    localStorage.setItem(`premium_expires_${userId}`, 
      new Date(Date.now() + (plan === 'annual' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString()
    )

    // Se Supabase configurado, salvar lá também
    if (isSupabaseConfigured() && supabase) {
      try {
        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + (plan === 'annual' ? 365 : 30))

        await supabase.from('subscriptions').insert([{
          user_id: userId,
          plan: 'premium',
          status: 'active',
          payment_method: paymentMethod,
          amount: selectedPlan.price,
          expires_at: expiresAt.toISOString()
        }])
      } catch (err) {
        console.error('Erro ao salvar no Supabase:', err)
      }
    }
  }

  const copyPixCode = () => {
    if (paymentData?.qrCode) {
      navigator.clipboard.writeText(paymentData.qrCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  // Tela de sucesso
  if (paymentSuccess && paymentMethod === 'credit_card') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-lime-50 dark:from-emerald-950 dark:to-lime-950 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="pt-12 pb-8 text-center">
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Pagamento Aprovado!</h2>
            <p className="text-muted-foreground mb-6">
              Seu plano Premium foi ativado com sucesso.
            </p>
            <div className="space-y-2 text-sm text-muted-foreground mb-6">
              <p>✅ Acesso a todos os recursos premium</p>
              <p>✅ Relatórios e análises ilimitadas</p>
              <p>✅ Suporte prioritário</p>
            </div>
            <Button 
              className="w-full bg-gradient-to-r from-emerald-600 to-lime-600"
              onClick={() => router.push('/dashboard')}
            >
              Ir para o Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Tela de PIX
  if (paymentSuccess && paymentMethod === 'pix' && paymentData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4">
        <div className="container mx-auto max-w-2xl py-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/premium')}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>

          <Card className="border-0 shadow-xl">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <CardTitle>Pague com PIX</CardTitle>
              <CardDescription>
                Escaneie o QR Code ou copie o código para pagar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* QR Code */}
              <div className="bg-white p-6 rounded-lg border-2 border-dashed">
                <img 
                  src={paymentData.qrCodeUrl} 
                  alt="QR Code PIX" 
                  className="w-64 h-64 mx-auto"
                />
              </div>

              {/* Código PIX */}
              <div className="space-y-2">
                <Label>Código PIX Copia e Cola</Label>
                <div className="flex gap-2">
                  <Input 
                    value={paymentData.qrCode} 
                    readOnly 
                    className="font-mono text-sm"
                  />
                  <Button 
                    variant="outline" 
                    onClick={copyPixCode}
                    className="shrink-0"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              {/* Valor */}
              <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-lg text-center">
                <p className="text-sm text-muted-foreground mb-1">Valor a pagar</p>
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                  R$ {selectedPlan.price.toFixed(2)}
                </p>
              </div>

              {/* Instruções */}
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Como pagar:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Abra o app do seu banco</li>
                  <li>Escolha pagar com PIX</li>
                  <li>Escaneie o QR Code ou cole o código</li>
                  <li>Confirme o pagamento</li>
                </ol>
              </div>

              {/* Alerta */}
              <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                    Ativação automática
                  </p>
                  <p className="text-blue-700 dark:text-blue-300">
                    Seu plano Premium será ativado automaticamente após a confirmação do pagamento (geralmente instantâneo).
                  </p>
                </div>
              </div>

              <Button 
                className="w-full"
                variant="outline"
                onClick={() => router.push('/dashboard')}
              >
                Voltar ao Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Tela principal de checkout
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4">
      <div className="container mx-auto max-w-4xl py-8">
        <Button
          variant="ghost"
          onClick={() => router.push('/premium')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulário de Pagamento */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle>Escolha o Plano</CardTitle>
                <CardDescription>Selecione o plano que melhor se adequa a você</CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={plan} onValueChange={(value: any) => setPlan(value)}>
                  <div className="space-y-3">
                    <label className="flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer hover:bg-accent transition-colors">
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="monthly" id="monthly" />
                        <div>
                          <p className="font-medium">Plano Mensal</p>
                          <p className="text-sm text-muted-foreground">R$ 19,90/mês</p>
                        </div>
                      </div>
                      <span className="text-lg font-bold">R$ 19,90</span>
                    </label>

                    <label className="flex items-center justify-between p-4 border-2 border-emerald-500 rounded-lg cursor-pointer hover:bg-accent transition-colors relative overflow-hidden">
                      <div className="absolute top-2 right-2 bg-emerald-500 text-white text-xs px-2 py-1 rounded">
                        Economize 40%
                      </div>
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="annual" id="annual" />
                        <div>
                          <p className="font-medium">Plano Anual</p>
                          <p className="text-sm text-muted-foreground">R$ 11,99/mês • 2 meses grátis</p>
                        </div>
                      </div>
                      <span className="text-lg font-bold">R$ 143,90</span>
                    </label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle>Forma de Pagamento</CardTitle>
                <CardDescription>Escolha como deseja pagar</CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-accent transition-colors">
                      <RadioGroupItem value="pix" id="pix" />
                      <Smartphone className="w-5 h-5 text-emerald-600" />
                      <div className="flex-1">
                        <p className="font-medium">PIX</p>
                        <p className="text-sm text-muted-foreground">Aprovação instantânea</p>
                      </div>
                      <Check className="w-5 h-5 text-emerald-600" />
                    </label>

                    <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-accent transition-colors">
                      <RadioGroupItem value="credit_card" id="credit_card" />
                      <CreditCard className="w-5 h-5 text-blue-600" />
                      <div className="flex-1">
                        <p className="font-medium">Cartão de Crédito</p>
                        <p className="text-sm text-muted-foreground">Parcelamento disponível</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-accent transition-colors">
                      <RadioGroupItem value="boleto" id="boleto" />
                      <FileText className="w-5 h-5 text-orange-600" />
                      <div className="flex-1">
                        <p className="font-medium">Boleto Bancário</p>
                        <p className="text-sm text-muted-foreground">Vencimento em 3 dias</p>
                      </div>
                    </label>
                  </div>
                </RadioGroup>

                {/* Formulário de Cartão */}
                {paymentMethod === 'credit_card' && (
                  <div className="mt-6 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="card-number">Número do Cartão</Label>
                      <Input
                        id="card-number"
                        placeholder="0000 0000 0000 0000"
                        value={cardData.number}
                        onChange={(e) => setCardData({ ...cardData, number: e.target.value })}
                        maxLength={19}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="card-name">Nome no Cartão</Label>
                      <Input
                        id="card-name"
                        placeholder="NOME COMPLETO"
                        value={cardData.name}
                        onChange={(e) => setCardData({ ...cardData, name: e.target.value.toUpperCase() })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="card-expiry">Validade</Label>
                        <Input
                          id="card-expiry"
                          placeholder="MM/AA"
                          value={cardData.expiry}
                          onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                          maxLength={5}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="card-cvv">CVV</Label>
                        <Input
                          id="card-cvv"
                          placeholder="000"
                          type="password"
                          value={cardData.cvv}
                          onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                          maxLength={4}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Resumo do Pedido */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-xl sticky top-4">
              <CardHeader>
                <CardTitle>Resumo do Pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Plano</span>
                    <span className="font-medium">{selectedPlan.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Período</span>
                    <span className="font-medium">
                      {plan === 'annual' ? '12 meses' : '1 mês'}
                    </span>
                  </div>
                  {plan === 'annual' && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Desconto</span>
                      <span className="font-medium text-emerald-600">-40%</span>
                    </div>
                  )}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-medium">Total</span>
                    <span className="text-2xl font-bold text-emerald-600">
                      R$ {selectedPlan.price.toFixed(2)}
                    </span>
                  </div>

                  {plan === 'annual' && (
                    <p className="text-xs text-muted-foreground text-center mb-4">
                      Equivalente a R$ {selectedPlan.pricePerMonth}/mês
                    </p>
                  )}

                  <Button
                    className="w-full bg-gradient-to-r from-emerald-600 to-lime-600 hover:from-emerald-700 hover:to-lime-700"
                    onClick={handlePayment}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processando...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Finalizar Pagamento
                      </>
                    )}
                  </Button>
                </div>

                <div className="space-y-2 text-xs text-muted-foreground pt-4 border-t">
                  <p className="flex items-center gap-2">
                    <Check className="w-3 h-3 text-emerald-600" />
                    Pagamento 100% seguro
                  </p>
                  <p className="flex items-center gap-2">
                    <Check className="w-3 h-3 text-emerald-600" />
                    Garantia de 7 dias
                  </p>
                  <p className="flex items-center gap-2">
                    <Check className="w-3 h-3 text-emerald-600" />
                    Cancele quando quiser
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
