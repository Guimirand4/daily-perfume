'use client'

import { useState, useEffect, useCallback } from 'react'
import { DadosClima } from '@/types'

export function useClima() {
  const [clima, setClima] = useState<DadosClima | null>(null)
  const [carregando, setCarregando] = useState<boolean>(true)
  const [erro, setErro] = useState<string | null>(null)
  const [cidadeBusca, setCidadeBusca] = useState<string>('')

  const buscarClima = useCallback(async (params?: { lat?: number; lon?: number; city?: string }) => {
    try {
      setCarregando(true)
      setErro(null)

      const url = new URL('/api/clima', window.location.origin)
      if (params?.lat !== undefined && params?.lon !== undefined) {
        url.searchParams.set('lat', params.lat.toString())
        url.searchParams.set('lon', params.lon.toString())
      } else if (params?.city) {
        url.searchParams.set('city', params.city)
      }

      const res = await fetch(url.toString())
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        throw new Error(errJson.error || `Erro HTTP ${res.status}`)
      }

      const dados: DadosClima = await res.json()
      setClima(dados)
    } catch (err: any) {
      console.error('Falha ao obter clima:', err)
      setErro(err?.message || 'Não foi possível carregar os dados meteorológicos.')
    } finally {
      setCarregando(false)
    }
  }, [])

  // Na montagem tenta pegar a localização do navegador
  useEffect(() => {
    if (typeof window === 'undefined') return

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          buscarClima({ lat: pos.coords.latitude, lon: pos.coords.longitude })
        },
        (geoErr) => {
          console.warn('Geolocalização não autorizada ou indisponível:', geoErr.message)
          // Fallback para cidade padrão
          buscarClima()
        },
        { timeout: 7000 }
      )
    } else {
      buscarClima()
    }
  }, [buscarClima])

  return {
    clima,
    carregando,
    erro,
    buscarClima,
    cidadeBusca,
    setCidadeBusca,
  }
}
