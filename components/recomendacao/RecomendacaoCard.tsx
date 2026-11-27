import React, { useState } from 'react'
import Link from 'next/link'
import { RecomendacaoDia } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sparkles, Trophy, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react'
import { getFamiliaLabel } from '@/lib/clima'

interface RecomendacaoCardProps {
  recomendacao: RecomendacaoDia
  posicao: number
}

const posicaoConfig: Record<number, { numBg: string; numText: string; borderClass: string; label: string; badgeGlow: string }> = {
  1: {
    numBg: 'bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500',
    numText: 'text-black',
    borderClass: 'border-gold-500/70 shadow-lg shadow-gold-500/10 bg-gradient-to-br from-card via-card to-gold-500/5',
    label: '1º Escolha de Ouro',
    badgeGlow: 'border-amber-400/40 text-amber-500 bg-amber-500/10'
  },
  2: {
    numBg: 'bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400',
    numText: 'text-black',
    borderClass: 'border-border/80 bg-card hover:border-gold-500/30',
    label: '2º Destaque Nobre',
    badgeGlow: 'border-slate-400/30 text-slate-400 bg-slate-400/10'
  },
  3: {
    numBg: 'bg-gradient-to-br from-amber-600 via-amber-700 to-amber-800',
    numText: 'text-white',
    borderClass: 'border-border/80 bg-card hover:border-gold-500/30',
    label: '3º Opção Harmônica',
    badgeGlow: 'border-amber-700/30 text-amber-600 dark:text-amber-400 bg-amber-700/10'
  },
}

export function RecomendacaoCard({ recomendacao, posicao }: RecomendacaoCardProps) {
  const { perfume, score, destaque, motivo } = recomendacao
  const [navegando, setNavegando] = useState(false)
  const cfg = posicaoConfig[posicao] ?? {
    numBg: 'bg-gold-500',
    numText: 'text-black',
    borderClass: 'border-border/80 bg-card',
    label: `${posicao}ª Opção`,
    badgeGlow: 'border-gold-500/30 text-gold-500 bg-gold-500/10'
  }

  return (
    <Card className={`relative overflow-hidden border transition-all duration-300 rounded-2xl ${cfg.borderClass}`}>
      {/* Badge Top 1 Dourado */}
      {posicao === 1 && (
        <div className="absolute top-0 right-0">
          <div className="bg-gold-500 text-black text-[9px] sm:text-[10px] font-bold px-2.5 sm:px-3 py-1 rounded-bl-xl shadow-md flex items-center gap-1 uppercase tracking-wider">
            <Trophy className="h-3 w-3" /> Melhores Notas Hoje
          </div>
        </div>
      )}

      <CardContent className="p-4 sm:p-5">
        {/* Bloco Superior: Posição + Emoji + Info + Afinidade */}
        <div className="flex items-start sm:items-center justify-between gap-3">
          
          <div className="flex items-center gap-2.5 sm:gap-3.5 flex-1 min-w-0">
            {/* Posição Circular */}
            <div className={`h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold shadow-md ${cfg.numBg} ${cfg.numText}`}>
              {posicao}º
            </div>

            {/* Emoji do Frasco */}
            <div className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 flex items-center justify-center rounded-2xl bg-gold-500/10 border border-gold-500/25 text-2xl sm:text-3xl shadow-inner">
              {perfume.emoji || '✨'}
            </div>

            {/* Nome e Marca */}
            <div className="flex-1 min-w-0 pr-2 sm:pr-0">
              <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider truncate">
                {perfume.marca}
              </p>
              <h3 className="font-serif text-base sm:text-lg font-bold text-foreground leading-tight truncate">
                {perfume.nome}
              </h3>
              
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 border-gold-500/30 text-gold-600 dark:text-gold-400">
                  {perfume.concentracao}
                </Badge>
                <Badge variant="secondary" className="text-[10px] py-0 px-1.5 h-4">
                  {getFamiliaLabel(perfume.familia)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Afinidade Térmica (Desktop) */}
          <div className="hidden sm:flex flex-col items-end shrink-0 pl-2">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-gold-600 dark:text-gold-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{score}% afinidade</span>
            </div>
            <Link
              href={`/perfume/${perfume.id}`}
              className="mt-1"
              onClick={() => setNavegando(true)}
            >
              <Button
                variant="ghost"
                size="sm"
                disabled={navegando}
                className="h-7 text-xs gap-1 text-gold-600 dark:text-gold-400 hover:text-gold-500 px-2"
              >
                {navegando ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin text-gold-500" />
                    Abrindo...
                  </>
                ) : (
                  <>
                    Ver Frasco <ArrowRight className="h-3 w-3" />
                  </>
                )}
              </Button>
            </Link>
          </div>

          {/* Afinidade Térmica Badge (Mobile) */}
          <div className="sm:hidden shrink-0 pt-0.5">
            <div className="flex items-center gap-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400 bg-gold-500/10 border border-gold-500/20 px-2 py-0.5 rounded-full">
              <ShieldCheck className="h-3 w-3" />
              <span>{score}%</span>
            </div>
          </div>
        </div>

        {/* Motivo e Destaque da IA (Em largura total, sem recuo forçado no mobile) */}
        {(destaque || motivo) && (
          <div className="mt-3 pt-3 border-t border-border/50 space-y-1.5">
            {destaque && (
              <div className="flex items-start gap-1.5 text-xs font-semibold text-gold-600 dark:text-gold-400">
                <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-gold-500" />
                <span className="leading-snug">{destaque}</span>
              </div>
            )}
            {motivo && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                {motivo}
              </p>
            )}
          </div>
        )}

        {/* Botão Ver Detalhes (Mobile Touch-Friendly) */}
        <div className="sm:hidden mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground">
            Fixação estimada: ~{perfume.duracaoEstimada}h
          </span>
          <Link
            href={`/perfume/${perfume.id}`}
            onClick={() => setNavegando(true)}
          >
            <Button
              variant="outline"
              size="sm"
              disabled={navegando}
              className="h-7 text-xs gap-1 text-gold-600 dark:text-gold-400 border-gold-500/30 hover:bg-gold-500/10 px-3"
            >
              {navegando ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin text-gold-500" />
                  Abrindo...
                </>
              ) : (
                <>
                  Ver Frasco <ArrowRight className="h-3 w-3" />
                </>
              )}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
