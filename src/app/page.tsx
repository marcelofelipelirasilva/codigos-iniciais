"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

export default function Home() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    // Verificar se usuário está logado (apenas no cliente)
    if (typeof window !== 'undefined') {
      const userId = localStorage.getItem('user_id')
      
      if (userId) {
        router.push('/dashboard')
      } else {
        router.push('/login')
      }
    }
  }, [router, mounted])

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-lime-900 flex items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-white mx-auto" />
        <p className="text-white text-lg">Carregando...</p>
      </div>
    </div>
  )
}
