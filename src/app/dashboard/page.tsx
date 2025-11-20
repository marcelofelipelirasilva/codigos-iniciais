"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { 
  Home, 
  TrendingUp, 
  Target, 
  CreditCard, 
  Settings, 
  LogOut,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Calendar,
  Sparkles,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getUserProfile } from "@/lib/auth"
import { getFinancialSummary, getTransactions } from "@/lib/analytics"
import { getPremiumInfo } from "@/lib/premium"

export default function DashboardPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("")
  const [summary, setSummary] = useState({ income: 0, expenses: 0, balance: 0 })
  const [recentTransactions, setRecentTransactions] = useState<any[]>([])
  const [premiumInfo, setPremiumInfo] = useState<any>(null)
  const [showTrialBanner, setShowTrialBanner] = useState(true)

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

        // Carregar perfil do usuário
        const profile = await getUserProfile(userId)
        if (profile) {
          setUserName(profile.name)
        }

        // Carregar resumo financeiro
        const financialSummary = await getFinancialSummary(userId)
        setSummary(financialSummary)

        // Carregar transações recentes
        const transactions = await getTransactions(userId)
        setRecentTransactions(transactions.slice(0, 5))

        // Carregar informações premium
        const premium = await getPremiumInfo(userId)
        setPremiumInfo(premium)
      } catch (error) {
        console.error('Erro ao carregar dados:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [mounted, router])

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear()
      router.push('/login')
    }
  }

  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-lime-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-lime-500 rounded-xl flex items-center justify-center">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Olá, {userName}!
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Bem-vindo de volta
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Trial Banner */}
      {premiumInfo?.isOnTrial && showTrialBanner && (
        <div className="bg-gradient-to-r from-emerald-600 to-lime-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5" />
                <p className="text-sm font-medium">
                  🎉 Você tem {premiumInfo.trialDaysRemaining} dias restantes de Premium grátis!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => router.push('/premium')}
                  className="bg-white/20 hover:bg-white/30 text-white border-0"
                >
                  Assinar agora
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setShowTrialBanner(false)}
                  className="text-white hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
            <CardHeader className="pb-3">
              <CardDescription className="text-emerald-100">Receitas</CardDescription>
              <CardTitle className="text-3xl font-bold">
                R$ {summary.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-emerald-100">
                <ArrowUpRight className="w-4 h-4" />
                <span className="text-sm">Este mês</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-red-500 to-red-600 text-white">
            <CardHeader className="pb-3">
              <CardDescription className="text-red-100">Despesas</CardDescription>
              <CardTitle className="text-3xl font-bold">
                R$ {summary.expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-red-100">
                <ArrowDownRight className="w-4 h-4" />
                <span className="text-sm">Este mês</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardHeader className="pb-3">
              <CardDescription className="text-blue-100">Saldo</CardDescription>
              <CardTitle className="text-3xl font-bold">
                R$ {summary.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-blue-100">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Disponível</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Button
            onClick={() => router.push('/dashboard')}
            className="h-24 flex-col gap-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
          >
            <Plus className="w-6 h-6" />
            <span className="text-sm">Nova Transação</span>
          </Button>

          <Button
            onClick={() => router.push('/goals')}
            className="h-24 flex-col gap-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
          >
            <Target className="w-6 h-6" />
            <span className="text-sm">Metas</span>
          </Button>

          <Button
            onClick={() => router.push('/credit')}
            className="h-24 flex-col gap-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
          >
            <CreditCard className="w-6 h-6" />
            <span className="text-sm">Crédito</span>
          </Button>

          <Button
            onClick={() => router.push('/dashboard')}
            className="h-24 flex-col gap-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
          >
            <TrendingUp className="w-6 h-6" />
            <span className="text-sm">Análises</span>
          </Button>
        </div>

        {/* Recent Transactions */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Transações Recentes</CardTitle>
                <CardDescription>Suas últimas movimentações financeiras</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                Ver todas
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <p>Nenhuma transação ainda</p>
                <p className="text-sm mt-2">Comece adicionando sua primeira transação</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === 'income' 
                          ? 'bg-emerald-100 dark:bg-emerald-900/30' 
                          : 'bg-red-100 dark:bg-red-900/30'
                      }`}>
                        {transaction.type === 'income' ? (
                          <ArrowUpRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ArrowDownRight className="w-5 h-5 text-red-600 dark:text-red-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {transaction.description || transaction.category}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {new Date(transaction.date).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${
                        transaction.type === 'income' 
                          ? 'text-emerald-600 dark:text-emerald-400' 
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'} R$ {Number(transaction.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {transaction.category}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 md:hidden">
        <div className="grid grid-cols-5 gap-1 p-2">
          <Button
            variant="ghost"
            className="flex-col gap-1 h-auto py-2"
            onClick={() => router.push('/dashboard')}
          >
            <Home className="w-5 h-5" />
            <span className="text-xs">Início</span>
          </Button>
          <Button
            variant="ghost"
            className="flex-col gap-1 h-auto py-2"
            onClick={() => router.push('/dashboard')}
          >
            <TrendingUp className="w-5 h-5" />
            <span className="text-xs">Análises</span>
          </Button>
          <Button
            variant="ghost"
            className="flex-col gap-1 h-auto py-2"
            onClick={() => router.push('/goals')}
          >
            <Target className="w-5 h-5" />
            <span className="text-xs">Metas</span>
          </Button>
          <Button
            variant="ghost"
            className="flex-col gap-1 h-auto py-2"
            onClick={() => router.push('/credit')}
          >
            <CreditCard className="w-5 h-5" />
            <span className="text-xs">Crédito</span>
          </Button>
          <Button
            variant="ghost"
            className="flex-col gap-1 h-auto py-2"
            onClick={() => router.push('/dashboard')}
          >
            <Settings className="w-5 h-5" />
            <span className="text-xs">Config</span>
          </Button>
        </div>
      </nav>
    </div>
  )
}
