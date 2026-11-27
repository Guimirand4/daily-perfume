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
  HeartHandshake
} from 'lucide-react'
import { getFamiliaLabel, getClimaLabel, getOcasiaoLabel } from '@/lib/clima'
import { toast } from 'sonner'

export default function DetalhePerfumePage() {
  const params = useParams()
  const router = useRouter()
  const { buscarPorId, atualizarPerfume, excluirPerfume } = usePerfumes()
  
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string)
  const [perfume, setPerfume] = useState<Perfume | null>(null)
  const [modalEdicao, setModalEdicao] = useState(false)

  useEffect(() => {
    let cancelado = false
    if (id) {
      Promise.resolve(buscarPorId(id)).then((encontrado) => {
        if (!cancelado && encontrado) {
          setPerfume(encontrado)
        }
      })
    }
    return () => {
      cancelado = true
    }
  }, [id, buscarPorId])

  if (!perfume) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-16 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold">Fragrância não encontrada</h2>
        <p className="text-muted-foreground text-sm">Este perfume pode ter sido removido ou não existe.</p>
        <Link href="/colecao">
          <Button variant="goldGlow" size="sm">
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
        <Link href="/colecao">
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs h-9 sm:h-8 px-2 sm:px-3 rounded-xl">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Voltar para Coleção</span>
            <span className="sm:hidden">Voltar</span>
          </Button>
        </Link>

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
          <Card className="border-border/70">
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
                  <span className="text-muted-foreground">Sillage (Rastro de Projeção):</span>
                  <div className="flex items-center gap-1 text-amber-500 font-semibold">
                    <span>{perfume.sillage}/5</span>
                    <span>{'★'.repeat(perfume.sillage)}{'☆'.repeat(5 - perfume.sillage)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Climas Ideais Recomendados */}
          <Card className="border-border/70">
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
          <Card className="border-border/70">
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
            <Card className="border-gold-500/30 bg-gold-500/5">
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
