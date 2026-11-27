'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { usePerfumes } from '@/hooks/usePerfumes'
import { Perfume } from '@/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PerfumeForm } from '@/components/perfume/PerfumeForm'
import { NotasOlfativas } from '@/components/perfume/NotasOlfativas'
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Clock, 
  Activity, 
  Radio, 
  Calendar,
  Sparkles,
  HeartHandshake,
  Loader2
} from 'lucide-react'
import { getFamiliaLabel, getClimaLabel, getOcasiaoLabel } from '@/lib/clima'
import { toast } from 'sonner'

export default function DetalhePerfumePage() {
  const params = useParams()
  const router = useRouter()
  const { buscarPorId, atualizarPerfume, excluirPerfume } = usePerfumes()
  
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string)
  const [perfume, setPerfume] = useState<Perfume | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [modalEdicao, setModalEdicao] = useState(false)
  const [voltando, setVoltando] = useState(false)

  useEffect(() => {
    let cancelado = false
    setCarregando(true)

    if (id) {
      Promise.resolve(buscarPorId(id))
        .then((encontrado) => {
          if (!cancelado) {
            setPerfume(encontrado || null)
          }
        })
        .catch((err) => {
          console.error('Erro ao buscar perfume:', err)
        })
        .finally(() => {
          if (!cancelado) {
            setCarregando(false)
          }
        })
    } else {
      setCarregando(false)
    }

    return () => {
      cancelado = true
    }
  }, [id, buscarPorId])

  const handleVoltar = () => {
    setVoltando(true)
    router.push('/colecao')
  }

  // TELA DE CARREGAMENTO ELEGANTE (Nunca mostra erro enquanto carrega)
  if (carregando) {
    return (
      <div className="container mx-auto max-w-4xl px-3.5 sm:px-6 py-6 sm:py-10 space-y-6 animate-pulse">
        {/* Barra superior skeleton */}
        <div className="flex items-center justify-between">
          <div className="h-9 w-28 rounded-xl bg-muted/60" />
          <div className="flex gap-2">
            <div className="h-9 w-20 rounded-xl bg-muted/60" />
            <div className="h-9 w-20 rounded-xl bg-muted/60" />
          </div>
        </div>

        {/* Card Principal Skeleton */}
        <div className="rounded-3xl border border-gold-500/20 bg-card/60 p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-3xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center">
              <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
            </div>
            <div className="flex-1 space-y-3 w-full">
              <div className="h-4 w-32 bg-muted/60 rounded" />
              <div className="h-8 w-3/4 bg-muted/60 rounded" />
              <div className="flex gap-2">
                <div className="h-6 w-20 bg-muted/50 rounded-full" />
                <div className="h-6 w-28 bg-muted/50 rounded-full" />
              </div>
              <div className="h-4 w-full bg-muted/40 rounded mt-3" />
            </div>
          </div>
        </div>

        {/* Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 rounded-2xl bg-muted/30 border border-border/50" />
          <div className="h-64 rounded-2xl bg-muted/30 border border-border/50" />
        </div>

        <div className="text-center pt-2">
          <span className="text-xs text-muted-foreground flex items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-gold-500 animate-spin-slow" />
            Carregando notas e pirâmide olfativa...
          </span>
        </div>
      </div>
    )
  }

  // TELA DE NÃO ENCONTRADO (Apenas se terminou de carregar de verdade e não existe)
  if (!perfume) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-16 text-center space-y-4 animate-fade-in">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          ✨
        </div>
        <h2 className="font-serif text-2xl font-bold">Fragrância não encontrada</h2>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          Este perfume pode ter sido removido ou o identificador não foi localizado na sua coleção.
        </p>
        <Link href="/colecao">
          <Button variant="goldGlow" size="sm" className="rounded-xl">
            Voltar para a Coleção
          </Button>
        </Link>
      </div>
    )
  }

  const handleSalvarEdicao = async (dados: any) => {
    const atualizado = await atualizarPerfume(perfume.id, dados)
    if (atualizado) {
      setPerfume(atualizado)
      setModalEdicao(false)
      toast.success('Fragrância atualizada com sucesso!')
    }
  }

  const handleExcluir = async () => {
    if (confirm(`Tem certeza que deseja excluir ${perfume.nome} da sua coleção?`)) {
      await excluirPerfume(perfume.id)
      toast.success('Perfume excluído!')
      router.push('/colecao')
    }
  }

  return (
    <div className="container mx-auto max-w-4xl px-3.5 sm:px-6 py-4 sm:py-8 space-y-5 sm:space-y-8 animate-fade-in">
      
      {/* Botão Voltar & Ações */}
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleVoltar}
          disabled={voltando}
          className="gap-1.5 text-xs h-9 sm:h-8 px-2 sm:px-3 rounded-xl"
        >
          {voltando ? (
            <Loader2 className="h-4 w-4 animate-spin text-gold-500" />
          ) : (
            <ArrowLeft className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Voltar para Coleção</span>
          <span className="sm:hidden">Voltar</span>
        </Button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setModalEdicao(true)}
            className="h-9 sm:h-8 gap-1.5 text-xs hover:border-gold-500 hover:text-gold-500 rounded-xl px-3"
          >
            <Edit className="h-3.5 w-3.5" />
            <span>Editar</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleExcluir}
            className="h-9 sm:h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl px-3"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Excluir</span>
          </Button>
        </div>
      </div>

      {/* Header Principal do Perfume */}
      <Card className="overflow-hidden border-gold-500/40 bg-gradient-to-br from-card via-card to-gold-500/5 shadow-xl rounded-2xl">
        <CardContent className="p-4 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
            
            {/* Frasco / Emoji Gigante */}
            <div className="flex h-20 w-20 sm:h-28 sm:w-28 items-center justify-center rounded-3xl bg-gold-500/15 border border-gold-500/30 text-4xl sm:text-6xl shadow-inner shrink-0">
              {perfume.emoji || '✨'}
            </div>

            {/* Títulos e Detalhes */}
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2">
                <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                  {perfume.marca}
                </span>
                {perfume.ano && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {perfume.ano}
                  </span>
                )}
                <Badge variant="gold" className="text-[10px] sm:text-xs">
                  {perfume.concentracao}
                </Badge>
              </div>

              <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">
                {perfume.nome}
              </h1>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2 pt-1">
                <Badge variant="secondary" className="text-[11px] sm:text-xs">
                  {getFamiliaLabel(perfume.familia)}
                </Badge>
                <Badge variant="outline" className="text-[11px] sm:text-xs flex items-center gap-1 border-gold-500/30">
                  <Clock className="h-3 w-3 text-gold-500" />
                  Fixação: ~{perfume.duracaoEstimada}h
                </Badge>
              </div>

              <p className="text-xs sm:text-sm text-muted-foreground italic pt-2 leading-relaxed">
                "{perfume.descricao}"
              </p>
            </div>

          </div>
        </CardContent>
      </Card>

      {/* Grid com Pirâmide Olfativa e Métricas Técnicas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Pirâmide Olfativa Completa */}
        <div className="space-y-4">
          <NotasOlfativas notas={perfume.notas} />
        </div>

        {/* Métricas Técnicas e Ocasiões */}
        <div className="space-y-6">
          
          {/* Intensidade e Sillage */}
          <Card className="border-border/70 rounded-2xl">
            <CardContent className="p-5 space-y-4">
              <h3 className="font-serif text-base font-bold text-foreground flex items-center gap-2">
                <Activity className="h-4 w-4 text-gold-500" />
                Desempenho e Presença
              </h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Intensidade Olfativa:</span>
                  <div className="flex items-center gap-1 text-amber-500 font-semibold">
                    <span>{perfume.intensidade}/5</span>
                    <span>{'★'.repeat(perfume.intensidade)}{'☆'.repeat(5 - perfume.intensidade)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Projeção (Sillage):</span>
                  <div className="flex items-center gap-1 text-amber-500 font-semibold">
                    <span>{perfume.sillage}/5</span>
                    <span>{'★'.repeat(perfume.sillage)}{'☆'.repeat(5 - perfume.sillage)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Climas Ideais Recomendados */}
          <Card className="border-border/70 rounded-2xl">
            <CardContent className="p-5 space-y-3">
              <h3 className="font-serif text-base font-bold text-foreground">
                Climas Ideais de Evaporação
              </h3>
              <div className="flex flex-wrap gap-2">
                {perfume.climasIdeais.map(c => (
                  <Badge key={c} variant="gold" className="text-xs py-1 px-3">
                    {getClimaLabel(c)}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Ocasiões */}
          <Card className="border-border/70 rounded-2xl">
            <CardContent className="p-5 space-y-3">
              <h3 className="font-serif text-base font-bold text-foreground flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-gold-500" />
                Melhores Ocasiões
              </h3>
              <div className="flex flex-wrap gap-2">
                {perfume.ocasioes.map(o => (
                  <Badge key={o} variant="secondary" className="text-xs py-1 px-3">
                    {getOcasiaoLabel(o)}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Notas Pessoais do Usuário */}
          {perfume.notasPessoais && (
            <Card className="border-gold-500/30 bg-gold-500/5 rounded-2xl">
              <CardContent className="p-5 space-y-2">
                <h3 className="font-serif text-sm font-bold text-gold-600 dark:text-gold-400 flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Suas Anotações Pessoais
                </h3>
                <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
                  {perfume.notasPessoais}
                </p>
              </CardContent>
            </Card>
          )}

        </div>

      </div>

      {/* Modal de Edição */}
      <Dialog open={modalEdicao} onOpenChange={setModalEdicao}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Editar {perfume.nome}
            </DialogTitle>
          </DialogHeader>
          <PerfumeForm
            perfumeInicial={perfume}
            onSalvar={handleSalvarEdicao}
            onCancelar={() => setModalEdicao(false)}
          />
        </DialogContent>
      </Dialog>

    </div>
  )
}
