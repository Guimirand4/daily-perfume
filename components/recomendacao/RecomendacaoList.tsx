'use client'

import React from 'react'
import { RecomendacaoDia } from '@/types'
import { RecomendacaoCard } from './RecomendacaoCard'
import { Loader2, Library, Plus } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface RecomendacaoListProps {
  recomendacoes: RecomendacaoDia[]
  carregando: boolean
  temPerfumes: boolean
  isCatalogando?: boolean
  onAdicionarPrimeiro?: () => void
}

export function RecomendacaoList({
  recomendacoes,
  carregando,
  temPerfumes,
  isCatalogando,
  onAdicionarPrimeiro
}: RecomendacaoListProps) {
  if (!temPerfumes) {
    return (
      <div className="rounded-2xl border border-dashed border-gold-500/40 p-6 sm:p-8 text-center space-y-4 bg-muted/10">
        <div className="mx-auto flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-gold-500/10 text-gold-500">
          <Library className="h-6 w-6 sm:h-7 sm:w-7" />
        </div>
        <div className="max-w-md mx-auto space-y-1">
          <h3 className="font-serif text-lg font-bold text-foreground">
            Sua coleção está vazia
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Cadastre os perfumes que você tem em sua coleção. A inteligência artificial cruzará as notas de cada frasco com o clima em tempo real!
          </p>
        </div>

        {/* Se estiver catalogando um perfume, oculta os botões de adicionar */}
        {!isCatalogando && (
          onAdicionarPrimeiro ? (
            <Button
              variant="goldGlow"
              size="sm"
              onClick={onAdicionarPrimeiro}
              className="text-xs rounded-xl shadow-md gap-1.5 h-10 px-4"
            >
              <Plus className="h-4 w-4" />
              <span>Adicionar Meu Primeiro Perfume</span>
            </Button>
          ) : (
            <Link href="/colecao">
              <Button variant="goldGlow" size="sm" className="text-xs rounded-xl shadow-md gap-1.5 h-10 px-4">
                <Plus className="h-4 w-4" />
                <span>Adicionar Meu Primeiro Perfume</span>
              </Button>
            </Link>
          )
        )}
      </div>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Recomendações para Hoje
            {carregando && (
              <span className="flex items-center gap-1.5 text-xs font-normal font-sans text-gold-500 bg-gold-500/10 px-2.5 py-0.5 rounded-full">
                <Loader2 className="h-3 w-3 animate-spin" />
                Refinando com IA...
              </span>
            )}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Fragrâncias calculadas cientificamente para a temperatura, umidade e hora atuais
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {recomendacoes.map((rec, index) => (
          <RecomendacaoCard
            key={rec.perfume.id}
            recomendacao={rec}
            posicao={index + 1}
          />
        ))}
      </div>
    </section>
  )
}
