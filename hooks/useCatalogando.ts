'use client'

import { useState, useEffect, useCallback } from 'react'

export interface InfoCatalogando {
  nome: string
  marca: string
  emoji: string
}

let estadoGlobalCatalogando: InfoCatalogando | null = null
const ouvintesCatalogando = new Set<(info: InfoCatalogando | null) => void>()

function notificar(info: InfoCatalogando | null) {
  estadoGlobalCatalogando = info
  ouvintesCatalogando.forEach((fn) => fn(info))
}

export function useCatalogando() {
  const [catalogando, setCatalogando] = useState<InfoCatalogando | null>(estadoGlobalCatalogando)

  useEffect(() => {
    const handler = (info: InfoCatalogando | null) => {
      setCatalogando(info)
    }
    ouvintesCatalogando.add(handler)
    return () => {
      ouvintesCatalogando.delete(handler)
    }
  }, [])

  const iniciarCatalogacao = useCallback((info: InfoCatalogando) => {
    notificar(info)
  }, [])

  const finalizarCatalogacao = useCallback(() => {
    notificar(null)
  }, [])

  return {
    catalogando,
    isCatalogando: catalogando !== null,
    iniciarCatalogacao,
    finalizarCatalogacao
  }
}
