"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  CreditCard,
  Plus,
  Calendar,
  Crown,
  ArrowLeft,
  Trash2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { supabase, isSupabaseConfigured, type Transaction } from "@/lib/supabase"

const CATEGORIES = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Lazer",
  "Contas",
  "Dívidas",
  "Saúde",
  "Educação",
  "Vestuário",
  "Outros"
]

const CARD_COLORS = [
  { name: 'Azul', class: 'bg-blue-500' },
  { name: 'Verde', class: 'bg-emerald-500' },
  { name: 'Roxo', class: 'bg-purple-500' },
  { name: 'Rosa', class: 'bg-pink-500' },
  { name: 'Laranja', class: 'bg-orange-500' },
  { name: 'Vermelho', class: 'bg-red-500' },
  { name: 'Amarelo', class: 'bg-yellow-500' },
  { name: 'Cinza', class: 'bg-gray-500' }
]

type CreditPurchase = Transaction & {
  billing_month: string
}

type MonthlyGroup = {
  month: string
  purchases: CreditPurchase[]
  total: number
}

export default function CreditPurchasesPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [isPremium, setIsPremium] = useState(false)
  const [purchases, setPurchases] = useState<CreditPurchase[]>([])
  const [monthlyGroups, setMonthlyGroups] = useState<MonthlyGroup[]>([])
  const [showNewPurchase, setShowNewPurchase] = useState(false)
  
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: '',
    card_nickname: '',
    card_color: 'bg-blue-500',
    installments: '1',
    date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      checkPremiumStatus()
      loadPurchases()
    }
  }, [mounted])

  const checkPremiumStatus = () => {
    if (typeof window === 'undefined') return
    
    const userId = localStorage.getItem('user_id')
    if (!userId) {
      router.push('/login')
      return
    }

    const premium = localStorage.getItem(`premium_${userId}`)
    const expires = localStorage.getItem(`premium_expires_${userId}`)
    
    if (premium === 'true' && expires && new Date(expires) > new Date()) {
      setIsPremium(true)
    } else {
      setIsPremium(false)
    }
  }

  const loadPurchases = async () => {
    if (typeof window === 'undefined') return

    const userId = localStorage.getItem('user_id')
    if (!userId) return

    // Carregar do localStorage
    const savedTransactions = localStorage.getItem(`transactions_${userId}`)
    if (savedTransactions) {
      const allTransactions: Transaction[] = JSON.parse(savedTransactions)
      const creditPurchases = allTransactions.filter(t => t.is_credit) as CreditPurchase[]
      setPurchases(creditPurchases)
      groupByMonth(creditPurchases)
    }

    // Se Supabase configurado, carregar de lá
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', userId)
          .eq('is_credit', true)
          .order('billing_month', { ascending: true })

        if (data) {
          setPurchases(data as CreditPurchase[])
          groupByMonth(data as CreditPurchase[])
        }
      } catch (err) {
        console.error('Erro ao carregar do Supabase:', err)
      }
    }
  }

  const groupByMonth = (creditPurchases: CreditPurchase[]) => {
    const groups: { [key: string]: CreditPurchase[] } = {}

    creditPurchases.forEach(purchase => {
      const month = purchase.billing_month || getNextMonth(purchase.date)
      if (!groups[month]) {
        groups[month] = []
      }
      groups[month].push(purchase)
    })

    const monthlyData: MonthlyGroup[] = Object.entries(groups)
      .map(([month, purchases]) => ({
        month,
        purchases,
        total: purchases.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0)
      }))
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())

    setMonthlyGroups(monthlyData)
  }

  const getNextMonth = (dateString: string) => {
    const date = new Date(dateString)
    date.setMonth(date.getMonth() + 1)
    return date.toISOString().split('T')[0].substring(0, 7) + '-01'
  }

  const handleAddPurchase = async () => {
    if (!formData.description || !formData.amount || !formData.category || !formData.card_nickname) {
      alert('Preencha todos os campos obrigatórios')
      return
    }

    const userId = localStorage.getItem('user_id')
    if (!userId) return

    const installments = parseInt(formData.installments)
    const totalAmount = parseFloat(formData.amount)
    const installmentAmount = totalAmount / installments

    // Criar transações para cada parcela
    const newPurchases: CreditPurchase[] = []
    
    for (let i = 0; i < installments; i++) {
      const purchaseDate = new Date(formData.date)
      const billingDate = new Date(purchaseDate)
      billingDate.setMonth(billingDate.getMonth() + i + 1)

      const newPurchase: CreditPurchase = {
        id: `${Date.now()}_${i}`,
        user_id: userId,
        description: `${formData.description}${installments > 1 ? ` (${i + 1}/${installments})` : ''}`,
        amount: installmentAmount,
        category: formData.category,
        payment_method: 'Crédito',
        date: formData.date,
        is_credit: true,
        installments: installments,
        current_installment: i + 1,
        card_nickname: formData.card_nickname,
        billing_month: billingDate.toISOString().split('T')[0].substring(0, 7) + '-01',
        created_at: new Date().toISOString()
      }

      newPurchases.push(newPurchase)
    }

    // Salvar no localStorage
    const savedTransactions = localStorage.getItem(`transactions_${userId}`)
    const allTransactions: Transaction[] = savedTransactions ? JSON.parse(savedTransactions) : []
    const updatedTransactions = [...allTransactions, ...newPurchases]
    localStorage.setItem(`transactions_${userId}`, JSON.stringify(updatedTransactions))

    // Se Supabase configurado, salvar lá
    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase.from('transactions').insert(newPurchases)
      } catch (err) {
        console.error('Erro ao salvar no Supabase:', err)
      }
    }

    setFormData({
      description: '',
      amount: '',
      category: '',
      card_nickname: '',
      card_color: 'bg-blue-500',
      installments: '1',
      date: new Date().toISOString().split('T')[0]
    })
    setShowNewPurchase(false)
    loadPurchases()
  }

  const handleDeletePurchase = async (purchaseId: string) => {
    const userId = localStorage.getItem('user_id')
    if (!userId) return

    // Remover do localStorage
    const savedTransactions = localStorage.getItem(`transactions_${userId}`)
    if (savedTransactions) {
      const allTransactions: Transaction[] = JSON.parse(savedTransactions)
      const updatedTransactions = allTransactions.filter(t => t.id !== purchaseId)
      localStorage.setItem(`transactions_${userId}`, JSON.stringify(updatedTransactions))
    }

    // Se Supabase configurado, remover de lá
    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase.from('transactions').delete().eq('id', purchaseId)
      } catch (err) {
        console.error('Erro ao deletar do Supabase:', err)
      }
    }

    loadPurchases()
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(value)
  }

  const formatMonth = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  }

  if (!mounted) {
    return null
  }

  if (!isPremium) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="pt-12 pb-8 text-center">
            <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <Crown className="w-12 h-12 text-amber-600 dark:text-amber-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Recurso Premium</h2>
            <p className="text-muted-foreground mb-6">
              Compras no Crédito é um recurso exclusivo para assinantes Premium.
            </p>
            <div className="space-y-2 text-sm text-muted-foreground mb-6">
              <p>💳 Controle de parcelas</p>
              <p>📅 Organização por mês de cobrança</p>
              <p>🎨 Badges personalizados</p>
            </div>
            <Button 
              className="w-full bg-gradient-to-r from-amber-600 to-yellow-600 mb-3"
              onClick={() => router.push('/premium')}
            >
              <Crown className="w-4 h-4 mr-2" />
              Assinar Premium
            </Button>
            <Button 
              variant="outline"
              className="w-full"
              onClick={() => router.push('/dashboard')}
            >
              Voltar ao Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <header className="bg-gradient-to-r from-blue-900 to-purple-900 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <Button
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4"
            onClick={() => router.push('/dashboard')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
                <CreditCard className="w-8 h-8" />
                Compras no Crédito
              </h1>
              <p className="text-blue-100 mt-1">
                Gerencie suas compras parceladas
              </p>
            </div>
            <Button
              className="bg-white/20 hover:bg-white/30 text-white"
              onClick={() => setShowNewPurchase(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Nova Compra
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {monthlyGroups.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="py-12 text-center">
              <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">Nenhuma compra no crédito registrada</p>
              <Button onClick={() => setShowNewPurchase(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Primeira Compra
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {monthlyGroups.map((group) => (
              <Card key={group.month} className="border-0 shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        {formatMonth(group.month)}
                      </CardTitle>
                      <CardDescription>
                        {group.purchases.length} compra{group.purchases.length !== 1 ? 's' : ''}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Total do mês</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {formatCurrency(group.total)}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {group.purchases.map((purchase) => (
                      <div
                        key={purchase.id}
                        className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
                            <CreditCard className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{purchase.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary" className="text-xs">
                                {purchase.category}
                              </Badge>
                              <Badge className={`${purchase.card_color || 'bg-blue-500'} text-white text-xs`}>
                                {purchase.card_nickname}
                              </Badge>
                              {purchase.installments && purchase.installments > 1 && (
                                <span className="text-xs text-muted-foreground">
                                  Parcela {purchase.current_installment}/{purchase.installments}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              Compra em: {new Date(purchase.date).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                              {formatCurrency(parseFloat(purchase.amount.toString()))}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeletePurchase(purchase.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Nova Compra no Crédito */}
      <Dialog open={showNewPurchase} onOpenChange={setShowNewPurchase}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nova Compra no Crédito</DialogTitle>
            <DialogDescription>
              Registre uma compra parcelada no cartão de crédito
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="description">Descrição *</Label>
              <Input
                id="description"
                placeholder="Ex: Notebook Dell"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Valor Total *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0,00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoria *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="card_nickname">Apelido do Cartão *</Label>
              <Input
                id="card_nickname"
                placeholder="Ex: Nubank, Inter, C6"
                value={formData.card_nickname}
                onChange={(e) => setFormData({ ...formData, card_nickname: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Cor do Badge</Label>
              <div className="grid grid-cols-4 gap-2">
                {CARD_COLORS.map((color) => (
                  <button
                    key={color.class}
                    type="button"
                    className={`h-10 rounded-lg ${color.class} ${formData.card_color === color.class ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`}
                    onClick={() => setFormData({ ...formData, card_color: color.class })}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="installments">Número de Parcelas *</Label>
              <Select value={formData.installments} onValueChange={(value) => setFormData({ ...formData, installments: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}x {formData.amount ? `de ${formatCurrency(parseFloat(formData.amount) / num)}` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Data da Compra *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowNewPurchase(false)}
            >
              Cancelar
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              onClick={handleAddPurchase}
            >
              Adicionar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
