'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { DadosClima } from '@/types'

export function useClima() {
  const [clima, setClima] = useState<DadosClima | null>(null)
  const [carregando, setCarregando] = useState<boolean>(true)
  const [erro, setErro] = useState<string | null>(null)
  const [cidadeBusca, setCidadeBusca] = useState<string>('')
  
  const ultimaBuscaRef = useRef<number>(0)

  const buscarClima = useCallback(async (params?: { lat?: number; lon?: number; city?: string }) => {
    try {
      setCarregando(true)
      setErro(null)

      const url = new URL('/api/clima', window.location.origin)
      // Timestamp para quebrar qualquer cache de navegador ou proxy
      url.searchParams.set('_t', Date.now().toString())

      if (params?.lat !== undefined && params?.lon !== undefined) {
        url.searchParams.set('lat', params.lat.toString())
        url.searchParams.set('lon', params.lon.toString())
      } else if (params?.city) {
        url.searchParams.set('city', params.city)
      }

      const res = await fetch(url.toString(), {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' }
      })

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        throw new Error(errJson.error || `Erro HTTP ${res.status}`)
      }

      const dados: DadosClima = await res.json()
      setClima(dados)
      ultimaBuscaRef.current = Date.now()
    } catch (err: any) {
      console.error('Falha ao obter clima:', err)
      setErro(err?.message || 'Não foi possível carregar os dados meteorológicos.')
    } finally {
      setCarregando(false)
    }
  }, [])

  const obterLocalizacaoAtual = useCallback(() => {
    if (typeof window === 'undefined') return

    if ('geolocation' in navigator) {
      setCarregando(true)
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          buscarClima({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude
          })
        },
        (geoErr) => {
          console.warn('Geolocalização não autorizada ou indisponível:', geoErr.message)
          // Fallback para cidade padrão
          buscarClima()
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0, // FORÇA BUSCA NOVA EM TEMPO REAL (SEM USAR CACHE DA POSIÇÃO)
          timeout: 10000
        }
      )
    } else {
      buscarClima()
    }
  }, [buscarClima])

  // Toda vez que entrar na página / montar o componente, dispara a busca de localização
  useEffect(() => {
    obterLocalizacaoAtual()

    // Atualiza quando o usuário volta para a aba
    const handleVisibilidade = () => {
      if (document.visibilityState === 'visible') {
        const tempoDecorrido = Date.now() - ultimaBuscaRef.current
        // Se já passaram mais de 5 minutos, atualiza automaticamente
        if (tempoDecorrido > 5 * 60 * 1000) {
          obterLocalizacaoAtual()
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilidade)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilidade)
    }
  }, [obterLocalizacaoAtual])

  return {
    clima,
    carregando,
    erro,
    buscarClima,
    obterLocalizacaoAtual,
    cidadeBusca,
    setCidadeBusca,
  }
}
