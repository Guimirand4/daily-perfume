'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Perfume } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Clock, 
  Trash2, 
  Eye, 
  Activity,
  Radio,
  Loader2
} from 'lucide-react'
import { getFamiliaLabel, getClimaLabel } from '@/lib/clima'
import { NotasOlfativas } from './NotasOlfativas'

interface PerfumeCardProps {
  perfume: Perfume
  onExcluir?: (id: string) => void
}

export function PerfumeCard({ perfume, onExcluir }: PerfumeCardProps) {
  const [confirmandoExcluir, setConfirmandoExcluir] = useState(false)
  const [navegando, setNavegando] = useState(false)

  return (
    <Card className="group relative overflow-hidden rounded-2xl border-border/80 bg-card hover:border-gold-500/50 hover:shadow-xl hover:shadow-gold-500/5 transition-all duration-300 flex flex-col justify-between">
      {/* Barra de brilho superior */}
      <div className="h-1 w-full bg-gradient-to-r from-transparent via-gold-500/40 to-transparent group-hover:via-gold-500 transition-all" />

      <CardContent className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header do Card com Emoji e Concentração */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-500/20 to-gold-500/5 border border-gold-500/20 text-2xl shadow-inner shrink-0 group-hover:scale-105 transition-transform">
                {perfume.emoji || '✨'}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs uppercase tracking-wider text-gold-600 dark:text-gold-400 font-medium truncate">
                  {perfume.marca} {perfume.ano ? `· ${perfume.ano}` : ''}
                </p>
                <h3 className="font-serif text-base sm:text-lg font-bold text-foreground leading-tight group-hover:text-gold-500 transition-colors truncate">
                  {perfume.nome}
                </h3>
              </div>
            </div>

            <Badge variant="outline" className="text-[10px] sm:text-[11px] font-semibold border-gold-500/40 text-gold-600 dark:text-gold-300 shrink-0">
              {perfume.concentracao}
            </Badge>
          </div>

          {/* Família e Duração */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
            <Badge variant="secondary" className="text-[10px] sm:text-[11px] py-0 px-2">
              {getFamiliaLabel(perfume.familia)}
            </Badge>
            <span className="flex items-center gap-1 text-muted-foreground text-[10px] sm:text-[11px]">
              <Clock className="h-3 w-3 text-gold-500" />
              {perfume.duracaoEstimada}h fixação
            </span>
          </div>

          {/* Intensidade e Sillage */}
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs py-1.5 px-2.5 rounded-xl bg-muted/30 border border-border/50">
            <div className="flex items-center justify-between min-w-0">
              <span className="text-muted-foreground flex items-center gap-1 text-[10px] sm:text-[11px] truncate">
                <Activity className="h-3 w-3 text-gold-500 shrink-0" /> Intensidade
              </span>
              <div className="flex text-amber-500 text-[10px] shrink-0 pl-1">
                {'★'.repeat(perfume.intensidade)}
              </div>
            </div>
            <div className="flex items-center justify-between min-w-0">
              <span className="text-muted-foreground flex items-center gap-1 text-[10px] sm:text-[11px] truncate">
                <Radio className="h-3 w-3 text-gold-500 shrink-0" /> Projeção
              </span>
              <div className="flex text-amber-500 text-[10px] shrink-0 pl-1">
                {'★'.repeat(perfume.sillage)}
              </div>
            </div>
          </div>

          {/* Descrição resumida */}
          <p className="mt-2.5 text-xs text-muted-foreground line-clamp-2 italic leading-relaxed">
            "{perfume.descricao}"
          </p>

          {/* Notas Olfativas Compactas */}
          <div className="mt-2.5 pt-2.5 border-t border-border/50">
            <NotasOlfativas notas={perfume.notas} compacto />
          </div>

          {/* Climas recomendados */}
          <div className="mt-2.5 flex flex-wrap gap-1">
            {perfume.climasIdeais.slice(0, 3).map(c => (
              <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-gold-500/10 text-gold-600 dark:text-gold-300 font-medium">
                {getClimaLabel(c)}
              </span>
            ))}
          </div>
        </div>

        {/* Rodapé com Ações Touch-Friendly */}
        <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
          <Link
            href={`/perfume/${perfume.id}`}
            className="flex-1"
            onClick={() => setNavegando(true)}
          >
            <Button
              variant="outline"
              size="sm"
              disabled={navegando}
              className="w-full text-xs h-9 sm:h-8 gap-1.5 hover:border-gold-500 hover:text-gold-500 rounded-xl"
            >
              {navegando ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-gold-500" />
                  Carregando...
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Ver Detalhes
                </>
              )}
            </Button>
          </Link>

          {onExcluir && (
            confirmandoExcluir ? (
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  variant="destructive"
                  size="sm"
                  className="h-9 sm:h-8 text-xs px-2.5 rounded-xl"
                  onClick={() => onExcluir(perfume.id)}
                >
                  Sim
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 sm:h-8 text-xs px-2.5 rounded-xl"
                  onClick={() => setConfirmandoExcluir(false)}
                >
                  Não
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 sm:h-8 sm:w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl shrink-0"
                onClick={() => setConfirmandoExcluir(true)}
                title="Excluir perfume"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )
          )}
        </div>
      </CardContent>
    </Card>
  )
}
