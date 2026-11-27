'use client'

import { useState, useEffect, useCallback } from 'react'
import { Perfume, DadosClima, RecomendacaoDia } from '@/types'
import { gerarRecomendacoesLocais } from '@/lib/recomendacao'

export function useRecomendacoes(perfumes: Perfume[], clima: DadosClima | null) {
  const [recomendacoes, setRecomendacoes] = useState<RecomendacaoDia[]>([])
  const [carregando, setCarregando] = useState<boolean>(false)

  const atualizarRecomendacoes = useCallback(async () => {
    if (!clima || perfumes.length === 0) {
      setRecomendacoes([])
      return
    }

    // Aplica imediatamente as recomendações com o algoritmo local (zero delay)
    const recomendacoesInstantaneas = gerarRecomendacoesLocais(perfumes, clima, 3)
    setRecomendacoes(recomendacoesInstantaneas)

    // E tenta enriquecer o texto em background via Gemini
    try {
      setCarregando(true)
      const res = await fetch('/api/recomendacao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ perfumes, clima })
      })

      if (res.ok) {
        const enriquecidas: RecomendacaoDia[] = await res.json()
        if (Array.isArray(enriquecidas) && enriquecidas.length > 0) {
          setRecomendacoes(enriquecidas)
        }
      }
    } catch (err) {
      console.warn('Usando recomendações locais após falha na IA:', err)
    } finally {
      setCarregando(false)
    }
  }, [perfumes, clima])

  useEffect(() => {
    atualizarRecomendacoes()
  }, [atualizarRecomendacoes])

  return {
    recomendacoes,
    carregando,
    atualizarRecomendacoes
  }
}
