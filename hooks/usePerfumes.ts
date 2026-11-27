'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Perfume } from '@/types'
import { createSupabasePerfumeRepository } from '@/lib/repository/supabase'

const CHAVE_CACHE_LOCAL = 'daily_perfume_cached_collection'

// Estado compartilhado em memória (Global Client State)
let memoriaCachePerfumes: Perfume[] | null = null
let memoriaCarregandoInicial = true
let ouvintes = new Set<(lista: Perfume[]) => void>()

function lerCacheLocalStorage(): Perfume[] | null {
  if (typeof window === 'undefined') return null
  try {
    const salvo = localStorage.getItem(CHAVE_CACHE_LOCAL)
    if (salvo) {
      const parsed = JSON.parse(salvo)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (err) {
    console.warn('Erro ao ler cache local de perfumes:', err)
  }
  return null
}

function salvarCacheLocalStorage(lista: Perfume[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(CHAVE_CACHE_LOCAL, JSON.stringify(lista))
  } catch (err) {
    console.warn('Erro ao salvar cache local de perfumes:', err)
  }
}

function notificarTodos(lista: Perfume[]) {
  memoriaCachePerfumes = lista
  memoriaCarregandoInicial = false
  salvarCacheLocalStorage(lista)
  ouvintes.forEach((listener) => listener(lista))
}

export function usePerfumes() {
  const repo = useMemo(() => createSupabasePerfumeRepository(), [])

  // Inicializa imediatamente com o cache em memória ou localStorage (0ms de espera ao mudar de aba!)
  const [perfumes, setPerfumes] = useState<Perfume[]>(() => {
    if (memoriaCachePerfumes !== null) {
      return memoriaCachePerfumes
    }
    const cacheLocal = lerCacheLocalStorage()
    if (cacheLocal !== null) {
      memoriaCachePerfumes = cacheLocal
      memoriaCarregandoInicial = false
      return cacheLocal
    }
    return []
  })

  // Se já temos cache, não precisa mostrar tela de carregamento bloqueante
  const [carregando, setCarregando] = useState<boolean>(() => {
    return memoriaCachePerfumes === null && lerCacheLocalStorage() === null
  })

  // Sincroniza com o banco de dados
  const sincronizarComBanco = useCallback(async (forcarCarregandoVisual = false) => {
    try {
      if (forcarCarregandoVisual && memoriaCachePerfumes === null) {
        setCarregando(true)
      }
      const lista = await repo.listar()
      setPerfumes(lista)
      notificarTodos(lista)
    } catch (err) {
      console.error('Erro ao listar perfumes do banco, mantendo cache:', err)
    } finally {
      setCarregando(false)
      memoriaCarregandoInicial = false
    }
  }, [repo])

  // Inscreve este hook para receber atualizações instantâneas de outras abas/componentes
  useEffect(() => {
    const handler = (novaLista: Perfume[]) => {
      setPerfumes(novaLista)
      setCarregando(false)
    }
    ouvintes.add(handler)

    // Se a memória ainda não buscou do banco nesta sessão, faz a primeira sincronização
    if (memoriaCarregandoInicial) {
      sincronizarComBanco(perfumes.length === 0)
    }

    return () => {
      ouvintes.delete(handler)
    }
  }, [sincronizarComBanco, perfumes.length])

  const criarPerfume = useCallback(async (dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>) => {
    const novo = await repo.criar(dados)
    // Atualiza imediatamente o cache local (Optimistic Update)
    const atualizada = [novo, ...(memoriaCachePerfumes || []).filter(p => p.id !== novo.id)]
    notificarTodos(atualizada)
    setPerfumes(atualizada)
    return novo
  }, [repo])

  const atualizarPerfume = useCallback(async (id: string, dados: Partial<Perfume>) => {
    const atualizado = await repo.atualizar(id, dados)
    if (atualizado) {
      const atualizada = (memoriaCachePerfumes || []).map(p => p.id === id ? atualizado : p)
      notificarTodos(atualizada)
      setPerfumes(atualizada)
    }
    return atualizado
  }, [repo])

  const excluirPerfume = useCallback(async (id: string) => {
    // Remove do cache imediatamente
    const atualizada = (memoriaCachePerfumes || []).filter(p => p.id !== id)
    notificarTodos(atualizada)
    setPerfumes(atualizada)

    const ok = await repo.excluir(id)
    return ok
  }, [repo])

  const buscarPorId = useCallback(async (id: string) => {
    // 1. Procura primeiro no cache local instantâneo (0ms de resposta!)
    if (memoriaCachePerfumes) {
      const matchMemoria = memoriaCachePerfumes.find(p => p.id === id)
      if (matchMemoria) return matchMemoria
    }

    const cacheLocal = lerCacheLocalStorage()
    if (cacheLocal) {
      const matchLocal = cacheLocal.find(p => p.id === id)
      if (matchLocal) return matchLocal
    }

    // 2. Se não estiver no cache (ex: acesso direto via URL), busca no repositório
    const doBanco = await repo.buscarPorId(id)
    if (doBanco && memoriaCachePerfumes) {
      notificarTodos([...memoriaCachePerfumes.filter(p => p.id !== id), doBanco])
    }
    return doBanco
  }, [repo])

  return {
    perfumes,
    carregando,
    recarregar: sincronizarComBanco,
    criarPerfume,
    atualizarPerfume,
    excluirPerfume,
    buscarPorId
  }
}
