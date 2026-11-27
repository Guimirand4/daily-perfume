import { NextRequest, NextResponse } from 'next/server'
import { DadosClima } from '@/types'
import { mapearCondicaoClima } from '@/lib/clima'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const lat = searchParams.get('lat')
    const lon = searchParams.get('lon')
    const city = searchParams.get('city')

    const apiKey = process.env.OPENWEATHER_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'Chave OPENWEATHER_API_KEY não configurada' }, { status: 500 })
    }

    const url = new URL('https://api.openweathermap.org/data/2.5/weather')
    if (lat && lon) {
      url.searchParams.set('lat', lat)
      url.searchParams.set('lon', lon)
    } else if (city) {
      url.searchParams.set('q', city)
    } else {
      // Padrão São Paulo se não passar coordenadas
      url.searchParams.set('q', 'São Paulo,BR')
    }

    url.searchParams.set('appid', apiKey)
    url.searchParams.set('units', 'metric')
    url.searchParams.set('lang', 'pt_br')

    const res = await fetch(url.toString(), {
      next: { revalidate: 900 } // Cache de 15 minutos
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error('Erro na resposta do OpenWeather:', res.status, errText)
      return NextResponse.json(
        { error: `Erro na API de clima (${res.status}): ${errText}` },
        { status: res.status }
      )
    }

    const data = await res.json()

    const weatherCode = data.weather?.[0]?.id ?? 800
    const condicao = mapearCondicaoClima(weatherCode)

    const payload: DadosClima = {
      cidade: data.name || 'Sua Localização',
      pais: data.sys?.country || 'BR',
      temperatura: Math.round(data.main?.temp ?? 23),
      sensacaoTermica: Math.round(data.main?.feels_like ?? 23),
      umidade: data.main?.humidity ?? 60,
      descricao: data.weather?.[0]?.description ?? 'Céu limpo',
      condicao,
      icone: data.weather?.[0]?.icon ?? '01d',
      vento: Math.round((data.wind?.speed ?? 3) * 3.6), // m/s para km/h
      lat: data.coord?.lat ?? Number(lat ?? 0),
      lon: data.coord?.lon ?? Number(lon ?? 0)
    }

    return NextResponse.json(payload)
  } catch (error: any) {
    console.error('Falha geral na rota de clima:', error)
    return NextResponse.json(
      { error: error?.message || 'Erro inesperado ao buscar clima' },
      { status: 500 }
    )
  }
}
