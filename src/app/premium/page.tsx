"use client"

import { useRouter } from "next/navigation"
import { Crown, Check, ArrowLeft, Zap, TrendingUp, FileText, Download, MessageCircle, Gift } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"

const premiumFeatures = [
  {
    icon: TrendingUp,
    title: "Todos os Gráficos",
    description: "Acesso completo a gráficos de pizza, barras e análises detalhadas"
  },
  {
    icon: FileText,
    title: "Relatórios Automáticos",
    description: "Relatórios mensais gerados automaticamente com insights"
  },
  {
    icon: Zap,
    title: "Recomendações Personalizadas",
    description: "IA analisa seus gastos e sugere onde economizar"
  },
  {
    icon: Download,
    title: "Exportação Completa",
    description: "Exporte para PDF, Excel e compartilhe no WhatsApp"
  },
  {
    icon: TrendingUp,
    title: "Análise Detalhada",
    description: "Descubra onde gastar menos com análises profundas"
  },
  {
    icon: MessageCircle,
    title: "Projeção Financeira",
    description: "Previsão de gastos e planejamento para os próximos meses"
  }
]

export default function PremiumPage() {
  const router = useRouter()

  const handleSubscribe = (plan: 'monthly' | 'annual') => {
    router.push(`/checkout?plan=${plan}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="bg-gradient-to-r from-amber-600 to-yellow-500 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <Button
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4"
            onClick={() => router.push('/dashboard')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              <Crown className="w-8 h-8" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Seja Premium</h1>
            <p className="text-lg text-amber-50">
              Desbloqueie todo o potencial do seu controle financeiro
            </p>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Trial Banner */}
        <Alert className="mb-8 border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800">
          <Gift className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <AlertDescription className="text-emerald-800 dark:text-emerald-200 font-medium">
            🎉 Novos usuários ganham 7 dias de Premium GRÁTIS ao se cadastrar! Experimente todos os recursos sem compromisso.
          </AlertDescription>
        </Alert>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {premiumFeatures.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="p-3 bg-gradient-to-br from-amber-100 to-yellow-100 dark:from-amber-900/30 dark:to-yellow-900/30 rounded-lg w-fit mb-3">
                  <feature.icon className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Plano Mensal */}
          <Card className="border-2 border-amber-200 dark:border-amber-800 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-gradient-to-br from-amber-500 to-yellow-500 text-white px-4 py-1 text-sm font-bold rounded-bl-lg">
              Popular
            </div>
            <CardHeader className="text-center pb-8">
              <CardTitle className="text-2xl mb-2">Plano Mensal</CardTitle>
              <div className="mt-4">
                <span className="text-5xl font-bold">R$ 19,90</span>
                <span className="text-muted-foreground">/mês</span>
              </div>
              <CardDescription className="mt-2">
                Cancele quando quiser
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-3">
                {[
                  "Todos os recursos premium",
                  "Relatórios ilimitados",
                  "Exportação para PDF e Excel",
                  "Suporte prioritário",
                  "Atualizações automáticas"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="p-1 bg-emerald-100 dark:bg-emerald-900/30 rounded-full">
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Button 
                className="w-full bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white shadow-lg text-lg py-6"
                onClick={() => handleSubscribe('monthly')}
              >
                <Crown className="w-5 h-5 mr-2" />
                Assinar Mensal
              </Button>
            </CardContent>
          </Card>

          {/* Plano Anual */}
          <Card className="border-2 border-emerald-200 dark:border-emerald-800 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-gradient-to-br from-emerald-500 to-lime-500 text-white px-4 py-1 text-sm font-bold rounded-bl-lg">
              Economize 40%
            </div>
            <CardHeader className="text-center pb-8">
              <CardTitle className="text-2xl mb-2">Plano Anual</CardTitle>
              <div className="mt-4">
                <span className="text-5xl font-bold">R$ 143,90</span>
                <span className="text-muted-foreground">/ano</span>
              </div>
              <CardDescription className="mt-2">
                <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                  R$ 11,99/mês
                </Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-3">
                {[
                  "Todos os recursos premium",
                  "Relatórios ilimitados",
                  "Exportação para PDF e Excel",
                  "Suporte prioritário VIP",
                  "Atualizações automáticas",
                  "2 meses grátis"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="p-1 bg-emerald-100 dark:bg-emerald-900/30 rounded-full">
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span className={i === 5 ? "font-bold text-emerald-600 dark:text-emerald-400" : ""}>
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              <Button 
                className="w-full bg-gradient-to-r from-emerald-600 to-lime-600 hover:from-emerald-700 hover:to-lime-700 text-white shadow-lg text-lg py-6"
                onClick={() => handleSubscribe('annual')}
              >
                <Crown className="w-5 h-5 mr-2" />
                Assinar Anual
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Payment Methods */}
        <Card className="mt-12 border-0 shadow-lg max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle>Formas de Pagamento</CardTitle>
            <CardDescription>Escolha a melhor opção para você</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 border rounded-lg">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                  <Zap className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="font-medium">Pix</p>
                  <p className="text-sm text-muted-foreground">Aprovação instantânea</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 border rounded-lg">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Crown className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="font-medium">Cartão de Crédito</p>
                  <p className="text-sm text-muted-foreground">Parcelamento disponível</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Guarantee */}
        <div className="text-center mt-12 max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full mb-4">
            <Check className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold mb-2">Garantia de 7 dias</h3>
          <p className="text-muted-foreground">
            Não gostou? Devolvemos 100% do seu dinheiro, sem perguntas.
          </p>
        </div>
      </div>
    </div>
  )
}
