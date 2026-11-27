'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useClima } from '@/hooks/useClima'
import { usePerfumes } from '@/hooks/usePerfumes'
import { useRecomendacoes } from '@/hooks/useRecomendacoes'
import { useAuth } from '@/hooks/useAuth'
import { ClimaWidget } from '@/components/clima/ClimaWidget'
import { RecomendacaoList } from '@/components/recomendacao/RecomendacaoList'
import { PerfumeCard } from '@/components/perfume/PerfumeCard'
import { PerfumeForm } from '@/components/perfume/PerfumeForm'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Plus, ArrowRight, Sparkles, Flame } from 'lucide-react'
import { toast } from 'sonner'

export default function HomePage() {
  const { clima, carregando: carregandoClima, erro: erroClima, buscarClima } = useClima()
  const { perfumes, carregando: carregandoPerfumes, criarPerfume, excluirPerfume } = usePerfumes()
  const { recomendacoes, carregando: carregandoRec } = useRecomendacoes(perfumes, clima)
  const { user } = useAuth()

  const [modalAberto, setModalAberto] = useState(false)

  const getSaudacao = () => {
    const hora = new Date().getHours()
    if (hora >= 5 && hora < 12) return 'Bom dia'
    if (hora >= 12 && hora < 18) return 'Boa tarde'
    return 'Boa noite'
  }

  // Fix 6: pega o primeiro nome do Google, ou "conhecedor" como fallback
  const getPrimeiroNome = () => {
    const nomeCompleto = user?.user_metadata?.full_name || user?.user_metadata?.name
    if (nomeCompleto) {
      return nomeCompleto.split(' ')[0]
    }
    return 'conhecedor'
  }

  const handleSalvarPerfume = async (dados: any) => {
    await criarPerfume(dados)
    setModalAberto(false)
    toast.success('Perfume adicionado com sucesso!')
  }

  return (
    <div className="container mx-auto max-w-6xl px-3.5 sm:px-6 py-4 sm:py-8 space-y-6 sm:space-y-10 animate-fade-in">
      
      {/* Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 sm:pb-4 border-b border-border/50">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Guia Olfativo Diário</span>
          </div>
          <h1 className="mt-1 font-serif text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-tight">
            {getSaudacao()}, {getPrimeiroNome()}.
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-xl leading-relaxed">
            A temperatura da sua pele e a umidade do ar alteram a evaporação das notas aromáticas. Descubra qual perfume harmoniza com o seu dia.
          </p>
        </div>

        {/* Botão de Adicionar Perfume Rápido */}
        <Dialog open={modalAberto} onOpenChange={setModalAberto}>
          <DialogTrigger asChild>
            <Button variant="goldGlow" size="default" className="w-full sm:w-auto gap-2 shrink-0 h-10 sm:h-10 text-xs sm:text-sm rounded-xl font-medium shadow-md">
              <Plus className="h-4 w-4" />
              <span>Adicionar Frasco</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl font-serif">
                <Sparkles className="h-5 w-5 text-gold-500" />
                Cadastrar Perfume com IA
              </DialogTitle>
            </DialogHeader>
            <PerfumeForm
              onSalvar={handleSalvarPerfume}
              onCancelar={() => setModalAberto(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Widget de Clima do Dia */}
      <section>
        <ClimaWidget
          clima={clima}
          carregando={carregandoClima}
          erro={erroClima}
          onBuscarCidade={(cidade) => buscarClima({ city: cidade })}
          onRecarregar={() => buscarClima()}
        />
      </section>

      {/* Recomendações Baseadas no Clima */}
      <section>
        <RecomendacaoList
          recomendacoes={recomendacoes}
          carregando={carregandoRec}
          temPerfumes={perfumes.length > 0}
        />
      </section>

      {/* Amostra da Coleção */}
      {perfumes.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-border/60">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Flame className="h-5 w-5 text-gold-500" />
                Sua Coleção Pessoal
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {perfumes.length} {perfumes.length === 1 ? 'fragrância cadastrada' : 'fragrâncias cadastradas'}
              </p>
            </div>

            <Link href="/colecao">
              <Button variant="ghost" size="sm" className="text-xs gap-1.5 text-gold-600 dark:text-gold-400 hover:text-gold-500">
                Ver toda a coleção
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {perfumes.slice(0, 3).map((perfume) => (
              <PerfumeCard
                key={perfume.id}
                perfume={perfume}
                onExcluir={excluirPerfume}
              />
            ))}
          </div>
        </section>
      )}

    </div>
  )
}
