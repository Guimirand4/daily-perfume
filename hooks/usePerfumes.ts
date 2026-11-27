'use client'

import { useState, useEffect, useCallback } from 'react'
import { Perfume } from '@/types'
import { LocalStoragePerfumeRepository } from '@/lib/repository/localStorage'

export function usePerfumes() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([])
  const [carregando, setCarregando] = useState<boolean>(true)

  const recarregar = useCallback(() => {
    const lista = LocalStoragePerfumeRepository.listar()
    setPerfumes(lista)
    setCarregando(false)
  }, [])

  useEffect(() => {
    recarregar()
  }, [recarregar])

  const criarPerfume = useCallback((dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>) => {
    const novo = LocalStoragePerfumeRepository.criar(dados)
    recarregar()
    return novo
  }, [recarregar])

  const atualizarPerfume = useCallback((id: string, dados: Partial<Perfume>) => {
    const atualizado = LocalStoragePerfumeRepository.atualizar(id, dados)
    recarregar()
    return atualizado
  }, [recarregar])

  const excluirPerfume = useCallback((id: string) => {
    const ok = LocalStoragePerfumeRepository.excluir(id)
    recarregar()
    return ok
  }, [recarregar])

  const buscarPorId = useCallback((id: string) => {
    return LocalStoragePerfumeRepository.buscarPorId(id)
  }, [])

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
