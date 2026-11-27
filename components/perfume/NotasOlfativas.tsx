import React from 'react'
import { NotasOlfativas as INotasOlfativas } from '@/types'

interface NotasOlfativasProps {
  notas: INotasOlfativas
  compacto?: boolean
}

export function NotasOlfativas({ notas, compacto = false }: NotasOlfativasProps) {
  if (compacto) {
    return (
      <div className="space-y-1 text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span className="font-semibold text-foreground/80">Topo:</span>
          <span className="truncate">{notas.topo.join(', ')}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span className="font-semibold text-foreground/80">Coração:</span>
          <span className="truncate">{notas.coracao.join(', ')}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span className="font-semibold text-foreground/80">Base:</span>
          <span className="truncate">{notas.base.join(', ')}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3 rounded-xl bg-muted/40 p-4 border border-border/60">
      <h4 className="text-xs font-semibold tracking-wider uppercase text-gold-600 dark:text-gold-400">
        Pirâmide Olfativa
      </h4>

      {/* Topo */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span>Notas de Topo (Saída)</span>
        </div>
        <div className="flex flex-wrap gap-1.5 pl-4">
          {notas.topo.map((n, i) => (
            <span
              key={i}
              className="inline-block rounded-md bg-background/80 px-2.5 py-1 text-xs border border-border/80 text-foreground/90"
            >
              {n}
            </span>
          ))}
        </div>
      </div>

      {/* Coração */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <span className="h-2 w-2 rounded-full bg-rose-400" />
          <span>Notas de Coração (Corpo)</span>
        </div>
        <div className="flex flex-wrap gap-1.5 pl-4">
          {notas.coracao.map((n, i) => (
            <span
              key={i}
              className="inline-block rounded-md bg-background/80 px-2.5 py-1 text-xs border border-border/80 text-foreground/90"
            >
              {n}
            </span>
          ))}
        </div>
      </div>

      {/* Base */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <span className="h-2 w-2 rounded-full bg-amber-700" />
          <span>Notas de Fundo (Fixação)</span>
        </div>
        <div className="flex flex-wrap gap-1.5 pl-4">
          {notas.base.map((n, i) => (
            <span
              key={i}
              className="inline-block rounded-md bg-background/80 px-2.5 py-1 text-xs border border-border/80 text-foreground/90"
            >
              {n}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
