import React from 'react'
import Link from 'next/link'
import { RecomendacaoDia } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sparkles, Trophy, ArrowRight, ShieldCheck, Thermometer } from 'lucide-react'
import { getFamiliaLabel } from '@/lib/clima'

interface RecomendacaoCardProps {
  recomendacao: RecomendacaoDia
  posicao: number
}

export function RecomendacaoCard({ recomendacao, posicao }: RecomendacaoCardProps) {
  const { perfume, score, destaque, motivo } = recomendacao

  const badgesPosicao: Record<number, { bg: string; text: string; label: string }> = {
    1: { bg: 'bg-amber-400 text-black', text: 'text-amber-500', label: '1º Escolha de Ouro' },
    2: { bg: 'bg-slate-300 text-black', text: 'text-slate-400', label: '2º Destaque Nobre' },
    3: { bg: 'bg-amber-700 text-white', text: 'text-amber-700', label: '3º Opção Harmônica' },
  }

  const badgeConfig = badgesPosicao[posicao] || { bg: 'bg-gold-500 text-black', text: 'text-gold-500', label: `${posicao}º Escolha` }

  return (
    <Card className={`relative overflow-hidden border transition-all duration-300 ${
      posicao === 1 
        ? 'border-gold-500/70 shadow-xl shadow-gold-500/10 bg-gradient-to-br from-card via-card to-gold-500/10' 
        : 'border-border/80 bg-card hover:border-gold-500/40'
    }`}>
      {/* Selo do 1º Lugar */}
      {posicao === 1 && (
        <div className="absolute top-0 right-0">
          <div className="bg-gold-500 text-black text-[10px] font-bold px-3 py-1 rounded-bl-xl shadow-md flex items-center gap-1 uppercase tracking-wider">
            <Trophy className="h-3 w-3" /> Melhores Notas Hoje
          </div>
        </div>
      )}

      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          
          {/* Informações Básicas */}
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-500/15 border border-gold-500/30 text-3xl shadow-inner shrink-0">
              {perfume.emoji || '✨'}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold uppercase tracking-wider ${badgeConfig.text}`}>
                  {badgeConfig.label}
                </span>
                <span className="text-muted-foreground text-xs">·</span>
                <span className="text-xs text-muted-foreground font-medium">
                  {perfume.marca}
                </span>
              </div>

              <h3 className="font-serif text-xl font-bold text-foreground">
                {perfume.nome}
              </h3>

              <div className="flex flex-wrap items-center gap-2 mt-1">
                <Badge variant="outline" className="text-[10px] py-0 border-gold-500/30 text-gold-600 dark:text-gold-400">
                  {perfume.concentracao}
                </Badge>
                <Badge variant="secondary" className="text-[10px] py-0">
                  {getFamiliaLabel(perfume.familia)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Medidor de Afinidade Climática */}
          <div className="flex items-center gap-3 bg-muted/40 px-4 py-2 rounded-xl border border-border/60 self-stretch sm:self-auto justify-between sm:justify-start">
            <div className="flex flex-col items-start sm:items-end">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-gold-500" /> Afinidade Térmica
              </span>
              <span className="text-2xl font-bold font-serif text-gold-600 dark:text-gold-400">
                {score}%
              </span>
            </div>
          </div>

        </div>

        {/* Motivo da Recomendação e Análise da IA */}
        <div className="mt-4 pt-4 border-t border-border/60 space-y-2">
          {destaque && (
            <div className="flex items-center gap-2 text-xs font-semibold text-gold-600 dark:text-gold-400">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{destaque}</span>
            </div>
          )}

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {motivo}
          </p>
        </div>

        {/* Link para o perfume */}
        <div className="mt-4 flex items-center justify-between pt-3 border-t border-border/40">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="font-medium text-foreground">Notas em evidência:</span>
            <span>{perfume.notas.topo.slice(0, 3).join(', ')}</span>
          </div>

          <Link href={`/perfume/${perfume.id}`}>
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-gold-600 dark:text-gold-400 hover:text-gold-500">
              Ver Frasco <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
