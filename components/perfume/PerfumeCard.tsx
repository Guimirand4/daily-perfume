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
  Star,
  Activity,
  Radio
} from 'lucide-react'
import { getFamiliaLabel, getClimaLabel } from '@/lib/clima'
import { NotasOlfativas } from './NotasOlfativas'

interface PerfumeCardProps {
  perfume: Perfume
  onExcluir?: (id: string) => void
}

export function PerfumeCard({ perfume, onExcluir }: PerfumeCardProps) {
  const [confirmandoExcluir, setConfirmandoExcluir] = useState(false)

  return (
    <Card className="group relative overflow-hidden rounded-2xl border-border/80 bg-card hover:border-gold-500/50 hover:shadow-xl hover:shadow-gold-500/5 transition-all duration-300 flex flex-col justify-between">
      {/* Barra de brilho superior */}
      <div className="h-1 w-full bg-gradient-to-r from-transparent via-gold-500/40 to-transparent group-hover:via-gold-500 transition-all" />

      <CardContent className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header do Card com Emoji e Concentração */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-500/20 to-gold-500/5 border border-gold-500/20 text-2xl shadow-inner group-hover:scale-105 transition-transform">
                {perfume.emoji || '✨'}
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-gold-600 dark:text-gold-400 font-medium">
                  {perfume.marca} {perfume.ano ? `· ${perfume.ano}` : ''}
                </p>
                <h3 className="font-serif text-lg font-bold text-foreground leading-tight group-hover:text-gold-500 transition-colors">
                  {perfume.nome}
                </h3>
              </div>
            </div>

            <Badge variant="outline" className="text-[11px] font-semibold border-gold-500/40 text-gold-600 dark:text-gold-300">
              {perfume.concentracao}
            </Badge>
          </div>

          {/* Família e Duração */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="secondary" className="text-[11px]">
              {getFamiliaLabel(perfume.familia)}
            </Badge>
            <span className="flex items-center gap-1 text-muted-foreground text-[11px]">
              <Clock className="h-3 w-3 text-gold-500" />
              {perfume.duracaoEstimada}h fixação
            </span>
          </div>

          {/* Intensidade e Sillage */}
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs py-2 px-3 rounded-xl bg-muted/30 border border-border/50">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1 text-[11px]">
                <Activity className="h-3 w-3 text-gold-500" /> Intensidade
              </span>
              <div className="flex text-amber-500 text-[10px]">
                {'★'.repeat(perfume.intensidade)}{'☆'.repeat(5 - perfume.intensidade)}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1 text-[11px]">
                <Radio className="h-3 w-3 text-gold-500" /> Projeção
              </span>
              <div className="flex text-amber-500 text-[10px]">
                {'★'.repeat(perfume.sillage)}{'☆'.repeat(5 - perfume.sillage)}
              </div>
            </div>
          </div>

          {/* Descrição resumida */}
          <p className="mt-3 text-xs text-muted-foreground line-clamp-2 italic">
            "{perfume.descricao}"
          </p>

          {/* Notas Olfativas Compactas */}
          <div className="mt-3 pt-3 border-t border-border/50">
            <NotasOlfativas notas={perfume.notas} compacto />
          </div>

          {/* Climas recomendados */}
          <div className="mt-3 flex flex-wrap gap-1">
            {perfume.climasIdeais.slice(0, 3).map(c => (
              <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-gold-500/10 text-gold-600 dark:text-gold-300 font-medium">
                {getClimaLabel(c)}
              </span>
            ))}
          </div>
        </div>

        {/* Rodapé com Ações */}
        <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
          <Link href={`/perfume/${perfume.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full text-xs h-8 gap-1.5 hover:border-gold-500 hover:text-gold-500">
              <Eye className="h-3.5 w-3.5" />
              Ver Detalhes
            </Button>
          </Link>

          {onExcluir && (
            confirmandoExcluir ? (
              <div className="flex items-center gap-1">
                <Button
                  variant="destructive"
                  size="sm"
                  className="h-8 text-xs px-2"
                  onClick={() => onExcluir(perfume.id)}
                >
                  Sim
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs px-2"
                  onClick={() => setConfirmandoExcluir(false)}
                >
                  Não
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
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
