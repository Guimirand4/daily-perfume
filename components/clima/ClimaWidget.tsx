'use client'

import React, { useState } from 'react'
import { DadosClima } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  CloudSun, 
  Droplets, 
  Wind, 
  MapPin, 
  Thermometer, 
  Search, 
  RefreshCw,
  Sun,
  CloudRain,
  CloudLightning,
  CloudFog,
  CloudSnow
} from 'lucide-react'
import { categorizarClima, getClimaLabel } from '@/lib/clima'

interface ClimaWidgetProps {
  clima: DadosClima | null
  carregando: boolean
  erro: string | null
  onBuscarCidade: (cidade: string) => void
  onRecarregar: () => void
}

export function ClimaWidget({
  clima,
  carregando,
  erro,
  onBuscarCidade,
  onRecarregar
}: ClimaWidgetProps) {
  const [cidadeInput, setCidadeInput] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (cidadeInput.trim()) {
      onBuscarCidade(cidadeInput.trim())
    }
  }

  const renderIconeClima = () => {
    if (!clima) return <CloudSun className="h-10 w-10 text-gold-500 animate-pulse" />
    switch (clima.condicao) {
      case 'ensolarado':
        return <Sun className="h-10 w-10 text-amber-500 animate-spin-slow" />
      case 'chuvoso':
        return <CloudRain className="h-10 w-10 text-sky-400" />
      case 'tempestade':
        return <CloudLightning className="h-10 w-10 text-purple-400" />
      case 'neblina':
        return <CloudFog className="h-10 w-10 text-slate-400" />
      case 'nevando':
        return <CloudSnow className="h-10 w-10 text-blue-200" />
      default:
        return <CloudSun className="h-10 w-10 text-gold-500" />
    }
  }

  const climasIdentificados = clima ? categorizarClima(clima) : []

  return (
    <Card className="relative overflow-hidden border-gold-500/30 bg-gradient-to-br from-card via-card to-gold-500/5 shadow-xl">
      <div className="absolute -top-12 -right-12 h-44 w-44 rounded-full bg-gold-500/10 blur-3xl pointer-events-none" />
      
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          {/* Informações Principais do Clima */}
          <div className="flex items-start gap-4">
            <div className="p-3.5 rounded-2xl bg-gold-500/10 border border-gold-500/20 shadow-inner flex items-center justify-center">
              {renderIconeClima()}
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <MapPin className="h-3.5 w-3.5 text-gold-500" />
                <span>{clima ? `${clima.cidade}, ${clima.pais}` : 'Detectando localização...'}</span>
              </div>

              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-4xl sm:text-5xl font-serif font-bold tracking-tight text-foreground">
                  {clima ? `${clima.temperatura}°C` : '--°C'}
                </span>
                <span className="text-sm text-muted-foreground capitalize">
                  {clima?.descricao || 'Consultando satélites...'}
                </span>
              </div>

              {/* Tags de perfis climáticos identificados */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {climasIdentificados.map(c => (
                  <Badge key={c} variant="gold" className="text-[11px] px-2.5 py-0.5">
                    {getClimaLabel(c)}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Métricas secundárias & Busca */}
          <div className="flex flex-col gap-4 md:items-end">
            <div className="grid grid-cols-3 gap-3 text-center sm:text-left">
              <div className="p-2.5 rounded-xl bg-background/60 border border-border/70">
                <div className="flex items-center justify-center sm:justify-start gap-1 text-[11px] text-muted-foreground">
                  <Thermometer className="h-3 w-3 text-gold-500" />
                  <span>Sensação</span>
                </div>
                <p className="text-base font-semibold mt-0.5 text-foreground">
                  {clima ? `${clima.sensacaoTermica}°C` : '--'}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-background/60 border border-border/70">
                <div className="flex items-center justify-center sm:justify-start gap-1 text-[11px] text-muted-foreground">
                  <Droplets className="h-3 w-3 text-sky-500" />
                  <span>Umidade</span>
                </div>
                <p className="text-base font-semibold mt-0.5 text-foreground">
                  {clima ? `${clima.umidade}%` : '--'}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-background/60 border border-border/70">
                <div className="flex items-center justify-center sm:justify-start gap-1 text-[11px] text-muted-foreground">
                  <Wind className="h-3 w-3 text-teal-500" />
                  <span>Vento</span>
                </div>
                <p className="text-base font-semibold mt-0.5 text-foreground">
                  {clima ? `${clima.vento} km/h` : '--'}
                </p>
              </div>
            </div>

            {/* Busca manual por cidade */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-56">
                <Input
                  type="text"
                  placeholder="Mudar cidade..."
                  value={cidadeInput}
                  onChange={(e) => setCidadeInput(e.target.value)}
                  className="h-8 text-xs pr-7 bg-background/80"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-gold-500"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRecarregar}
                disabled={carregando}
                className="h-8 px-2.5"
                title="Atualizar clima"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${carregando ? 'animate-spin text-gold-500' : ''}`} />
              </Button>
            </form>
          </div>

        </div>

        {erro && (
          <div className="mt-3 p-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-center justify-between">
            <span>{erro}</span>
            <Button variant="ghost" size="sm" onClick={onRecarregar} className="h-6 text-xs px-2">
              Tentar novamente
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
