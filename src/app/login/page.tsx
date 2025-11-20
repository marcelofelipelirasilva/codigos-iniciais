"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Phone, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"

export default function LoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
    }
    return value
  }

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const cleanPhone = phone.replace(/\D/g, "")
      
      // Simular envio de OTP (em produção, usar Supabase Auth)
      console.log("OTP enviado para:", cleanPhone)
      
      // Para desenvolvimento, aceitar qualquer código
      setStep("otp")
    } catch (err: any) {
      setError(err.message || "Erro ao enviar código")
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const cleanPhone = phone.replace(/\D/g, "")
      
      // Verificar se Supabase está configurado
      if (!isSupabaseConfigured() || !supabase) {
        // Modo desenvolvimento sem Supabase
        if (typeof window !== 'undefined') {
          localStorage.setItem('user_phone', cleanPhone)
          localStorage.setItem('user_id', 'demo-user-' + cleanPhone)
        }
        router.push('/onboarding')
        return
      }

      // Verificar se usuário já tem perfil
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('phone', cleanPhone)
        .single()

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError
      }

      if (profile) {
        // Usuário já existe, ir para dashboard
        if (typeof window !== 'undefined') {
          localStorage.setItem('user_id', profile.id)
          localStorage.setItem('user_phone', cleanPhone)
        }
        router.push('/dashboard')
      } else {
        // Novo usuário, ir para onboarding
        if (typeof window !== 'undefined') {
          localStorage.setItem('user_phone', cleanPhone)
        }
        router.push('/onboarding')
      }
    } catch (err: any) {
      console.error('Erro no login:', err)
      setError(err.message || "Código inválido")
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-lime-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-0 shadow-2xl">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-emerald-500 to-lime-500 rounded-2xl flex items-center justify-center shadow-lg">
            <Phone className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">
            {step === "phone" ? "Bem-vindo!" : "Confirme seu código"}
          </CardTitle>
          <CardDescription>
            {step === "phone" 
              ? "Entre com seu número de celular para continuar" 
              : `Enviamos um código para ${phone}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === "phone" ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Número de celular</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="(11) 98765-4321"
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  maxLength={15}
                  required
                  className="text-lg"
                />
              </div>

              {error && (
                <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                  {error}
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-emerald-600 to-lime-600 hover:from-emerald-700 hover:to-lime-700 text-white shadow-lg"
                disabled={loading || phone.replace(/\D/g, "").length !== 11}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    Continuar
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Código de verificação</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  maxLength={6}
                  required
                  className="text-lg text-center tracking-widest"
                />
                <p className="text-xs text-muted-foreground text-center">
                  💡 Modo desenvolvimento: use qualquer código de 6 dígitos
                </p>
              </div>

              {error && (
                <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-emerald-600 to-lime-600 hover:from-emerald-700 hover:to-lime-700 text-white shadow-lg"
                  disabled={loading || otp.length !== 6}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Confirmar"
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setStep("phone")
                    setOtp("")
                    setError("")
                  }}
                >
                  Voltar
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
