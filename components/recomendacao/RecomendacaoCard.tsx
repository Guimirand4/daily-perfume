import React from 'react'
import Link from 'next/link'
import { RecomendacaoDia } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sparkles, Trophy, ArrowRight, ShieldCheck } from 'lucide-react'
import { getFamiliaLabel } from '@/lib/clima'

interface RecomendacaoCardProps {
  recomendacao: RecomendacaoDia
  posicao: number
}

const posicaoConfig: Record<number, { numBg: string; numText: string; borderClass: string; label: string }> = {
  1: {
    numBg: 'bg-amber-400',
    numText: 'text-black',
    borderClass: 'border-gold-500/70 shadow-lg shadow-gold-500/10 bg-gradient-to-br from-card via-card to-gold-500/5',
    label: 'Escolha de Ouro',
  },
  2: {
    numBg: 'bg-slate-400',
    numText: 'text-black',
    borderClass: 'border-border/80 bg-card hover:border-gold-500/30',
    label: 'Destaque Nobre',
  },
  3: {
    numBg: 'bg-amber-700',
    numText: 'text-white',
    borderClass: 'border-border/80 bg-card hover:border-gold-500/30',
    label: 'Opção Harmônica',
  },
}

export function RecomendacaoCard({ recomendacao, posicao }: RecomendacaoCardProps) {
  const { perfume, score, destaque, motivo } = recomendacao
  const cfg = posicaoConfig[posicao] ?? {
    numBg: 'bg-gold-500',
    numText: 'text-black',
    borderClass: 'border-border/80 bg-card',
    label: `${posicao}ª Opção`,
  }

  return (
    <Card className={`relative overflow-hidden border transition-all duration-300 ${cfg.borderClass}`}>
      {posicao === 1 && (
        <div className="absolute top-0 right-0">
          <div className="bg-gold-500 text-black text-[10px] font-bold px-3 py-1 rounded-bl-xl shadow-md flex items-center gap-1 uppercase tracking-wider">
            <Trophy className="h-3 w-3" /> Melhores Notas Hoje
          </div>
        </div>
      )}

      <CardContent className="p-4 sm:p-5">
        {/* Linha principal */}
        <div className="flex items-center gap-3">

          {/* Número da posição */}
          <div className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${cfg.numBg} ${cfg.numText} shadow`}>
            {posicao}
          </div>

          {/* Emoji do frasco */}
          <div className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl bg-gold-500/10 border border-gold-500/25 text-2xl">
            {perfume.emoji || '✨'}
          </div>

          {/* Nome + marca + badges */}
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-muted-foreground font-medium truncate">
              {perfume.marca} · <span className="text-gold-600 dark:text-gold-400">{cfg.label}</span>
            </p>
            <h3 className="font-serif text-base sm:text-lg font-bold text-foreground leading-tight truncate">
              {perfume.nome}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
              <Badge variant="outline" className="text-[10px] py-0 h-4 border-gold-500/30 text-gold-600 dark:text-gold-400">
                {perfume.concentracao}
              </Badge>
              <Badge variant="secondary" className="text-[10px] py-0 h-4">
                {getFamiliaLabel(perfume.familia)}
              </Badge>
              {/* Afinidade inline */}
              <span className="flex items-center gap-0.5 text-[10px] font-semibold text-gold-600 dark:text-gold-400">
                <ShieldCheck className="h-3 w-3" />
                {score}% afinidade
              </span>
            </div>
          </div>

          {/* Botão ver frasco — desktop */}
          <div className="hidden sm:block shrink-0">
            <Link href={`/perfume/${perfume.id}`}>
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-gold-600 dark:text-gold-400 hover:text-gold-500">
                Ver <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Destaque + motivo */}
        {(destaque || motivo) && (
          <div className="mt-3 pl-[4.25rem] space-y-1">
            {destaque && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gold-600 dark:text-gold-400">
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>{destaque}</span>
              </div>
            )}
            {motivo && (
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                {motivo}
              </p>
            )}
          </div>
        )}

        {/* Botão ver frasco — mobile */}
        <div className="sm:hidden mt-3 pl-[4.25rem]">
          <Link href={`/perfume/${perfume.id}`}>
            <Button variant="ghost" size="sm" className="h-6 text-xs gap-1 text-gold-600 dark:text-gold-400 p-0">
              Ver detalhes <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
