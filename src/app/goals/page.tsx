"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Target, Plus, TrendingDown, AlertCircle, ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { getSpendingGoals, upsertSpendingGoal } from "@/lib/analytics"
import { hasPremiumAccess } from "@/lib/premium"

const CATEGORIES = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Saúde",
  "Educação",
  "Lazer",
  "Vestuário",
  "Outros"
]

export default function GoalsPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [goals, setGoals] = useState<any[]>([])
  const [hasPremium, setHasPremium] = useState(false)
  const [showDialog, setShowDialog] = useState(false)
  const [saving, setSaving] = useState(false)
  
  // Form state
  const [category, setCategory] = useState("")
  const [limitAmount, setLimitAmount] = useState("")

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    const loadData = async () => {
      try {
        if (typeof window === 'undefined') return

        const userId = localStorage.getItem('user_id')
        if (!userId) {
          router.push('/login')
          return
        }

        // Verificar acesso premium
        const premium = await hasPremiumAccess(userId)
        setHasPremium(premium)

        if (!premium) {
          router.push('/premium')
          return
        }

        // Carregar metas
        const userGoals = await getSpendingGoals(userId)
        setGoals(userGoals)
      } catch (error) {
        console.error('Erro ao carregar metas:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [mounted, router])

  const formatCurrency = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    const amount = parseInt(numbers) / 100
    return amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  const handleSaveGoal = async () => {
    if (!category || !limitAmount) return

    setSaving(true)
    try {
      if (typeof window === 'undefined') return

      const userId = localStorage.getItem('user_id')
      if (!userId) return

      const amount = parseFloat(limitAmount.replace(/\./g, '').replace(',', '.'))

      const result = await upsertSpendingGoal({
        user_id: userId,
        category,
        limit_amount: amount
      })

      if (result.success) {
        // Recarregar metas
        const userGoals = await getSpendingGoals(userId)
        setGoals(userGoals)
        
        // Resetar form
        setCategory("")
        setLimitAmount("")
        setShowDialog(false)
      }
    } catch (error) {
      console.error('Erro ao salvar meta:', error)
    } finally {
      setSaving(false)
    }
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return "bg-red-500"
    if (percentage >= 70) return "bg-yellow-500"
    return "bg-emerald-500"
  }

  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push('/dashboard')}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-lime-500 rounded-xl flex items-center justify-center">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    Metas de Gastos
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Controle seus limites por categoria
                  </p>
                </div>
              </div>
            </div>

            <Dialog open={showDialog} onOpenChange={setShowDialog}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-emerald-600 to-lime-600 hover:from-emerald-700 hover:to-lime-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Meta
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Criar Meta de Gastos</DialogTitle>
                  <DialogDescription>
                    Defina um limite de gastos para uma categoria específica
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Categoria</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Limite Mensal</Label>
                    <Input
                      type="text"
                      placeholder="0,00"
                      value={limitAmount}
                      onChange={(e) => setLimitAmount(formatCurrency(e.target.value))}
                    />
                  </div>

                  <Button
                    onClick={handleSaveGoal}
                    disabled={!category || !limitAmount || saving}
                    className="w-full bg-gradient-to-r from-emerald-600 to-lime-600 hover:from-emerald-700 hover:to-lime-700"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      "Criar Meta"
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {goals.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="text-center py-12">
              <Target className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Nenhuma meta criada
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Comece definindo limites de gastos para suas categorias
              </p>
              <Button
                onClick={() => setShowDialog(true)}
                className="bg-gradient-to-r from-emerald-600 to-lime-600 hover:from-emerald-700 hover:to-lime-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeira Meta
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.map((goal) => {
              const percentage = (goal.current_amount / goal.limit_amount) * 100
              const remaining = goal.limit_amount - goal.current_amount

              return (
                <Card key={goal.id} className="border-0 shadow-lg">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{goal.category}</CardTitle>
                      {percentage >= 90 && (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                    <CardDescription>
                      Meta mensal de gastos
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          Progresso
                        </span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {percentage.toFixed(0)}%
                        </span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          Gasto atual
                        </span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          R$ {goal.current_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          Limite
                        </span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          R$ {goal.limit_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          Disponível
                        </span>
                        <span className={`text-sm font-bold ${
                          remaining > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                        }`}>
                          R$ {Math.abs(remaining).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>

                    {percentage >= 90 && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                        <p className="text-xs text-red-800 dark:text-red-200 font-medium">
                          ⚠️ Atenção! Você está próximo do limite desta categoria
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
