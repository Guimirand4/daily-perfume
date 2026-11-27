'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Sparkles, ArrowLeft, ShieldCheck, Smartphone, Laptop, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // Se já estiver logado, redireciona para a home
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        router.push('/')
      }
    })
  }, [router, supabase])

  const handleGoogleLogin = async () => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (error) throw error
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao conectar com Google. Verifique a configuração no Supabase.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-8 animate-fade-in">
      <Card className="w-full max-w-md border-gold-500/40 bg-gradient-to-b from-card via-card to-gold-500/5 shadow-2xl shadow-gold-500/10 rounded-3xl overflow-hidden relative">
        <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-gold-500/15 blur-3xl pointer-events-none" />

        <CardContent className="p-8 sm:p-10 space-y-8 text-center relative">
          
          {/* Logo / Branding */}
          <div className="flex flex-col items-center gap-3">
            <div className="h-16 w-16 rounded-2xl bg-gold-gradient p-[1px] shadow-lg shadow-gold-500/30">
              <div className="h-full w-full flex items-center justify-center rounded-[15px] bg-background">
                <Sparkles className="h-8 w-8 text-gold-500" />
              </div>
            </div>
            <div>
              <h1 className="font-serif text-3xl font-bold bg-gold-gradient bg-clip-text text-transparent">
                Daily Perfume
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5 font-sans">
                Haute Parfumerie & Sincronização
              </p>
            </div>
          </div>

          {/* Mensagem de Valor */}
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-foreground">
              Sua coleção em todos os dispositivos
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Faça login com sua conta Google para sincronizar suas fragrâncias e notas de degustação entre o celular, computador e tablet.
            </p>
          </div>

          {/* Recursos de sincronização */}
          <div className="grid grid-cols-3 gap-2 py-3 px-4 rounded-2xl bg-muted/30 border border-border/60 text-xs text-muted-foreground">
            <div className="flex flex-col items-center gap-1">
              <Smartphone className="h-4 w-4 text-gold-500" />
              <span>Celular</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Laptop className="h-4 w-4 text-gold-500" />
              <span>Desktop</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-gold-500" />
              <span>Na Nuvem</span>
            </div>
          </div>

          {/* Botão de Login com Google */}
          <div className="space-y-3">
            <Button
              onClick={handleGoogleLogin}
              disabled={loading}
              variant="outline"
              size="lg"
              className="w-full gap-3 h-12 rounded-xl border-border/80 hover:border-gold-500 hover:bg-gold-500/5 font-semibold text-sm transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-gold-500" />
                  <span>Redirecionando para o Google...</span>
                </>
              ) : (
                <>
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span>Continuar com o Google</span>
                </>
              )}
            </Button>

            <Link href="/" className="inline-block">
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground gap-1">
                <ArrowLeft className="h-3 w-3" /> Continuar como visitante
              </Button>
            </Link>
          </div>

          <p className="text-[11px] text-muted-foreground/80 leading-relaxed">
            Seus dados são protegidos com segurança de nível de banco pelo Supabase Postgres e políticas de Row Level Security.
          </p>

        </CardContent>
      </Card>
    </div>
  )
}
