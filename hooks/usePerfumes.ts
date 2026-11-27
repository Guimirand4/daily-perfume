'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Perfume } from '@/types'
import { createSupabasePerfumeRepository } from '@/lib/repository/supabase'

export function usePerfumes() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([])
  const [carregando, setCarregando] = useState<boolean>(true)

  const repo = useMemo(() => createSupabasePerfumeRepository(), [])

  const recarregar = useCallback(async () => {
    try {
      setCarregando(true)
      const lista = await repo.listar()
      setPerfumes(lista)
    } catch (err) {
      console.error('Erro ao listar perfumes:', err)
    } finally {
      setCarregando(false)
    }
  }, [repo])

  useEffect(() => {
    recarregar()
  }, [recarregar])

  const criarPerfume = useCallback(async (dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>) => {
    const novo = await repo.criar(dados)
    await recarregar()
    return novo
  }, [repo, recarregar])

  const atualizarPerfume = useCallback(async (id: string, dados: Partial<Perfume>) => {
    const atualizado = await repo.atualizar(id, dados)
    await recarregar()
    return atualizado
  }, [repo, recarregar])

  const excluirPerfume = useCallback(async (id: string) => {
    const ok = await repo.excluir(id)
    await recarregar()
    return ok
  }, [repo, recarregar])

  const buscarPorId = useCallback((id: string) => {
    return repo.buscarPorId(id)
  }, [repo])

  return {
    perfumes,
    carregando,
    recarregar,
    criarPerfume,
    atualizarPerfume,
    excluirPerfume,
    buscarPorId
  }
}
