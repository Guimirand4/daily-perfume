import { DadosClima, Clima, CondicaoClima } from '@/types'

export function mapearCondicaoClima(id: number): CondicaoClima {
  // IDs padrão da OpenWeatherMap: https://openweathermap.org/weather-conditions
  if (id >= 200 && id < 300) return 'tempestade'
  if (id >= 300 && id < 600) return 'chuvoso'
  if (id >= 600 && id < 700) return 'nevando'
  if (id >= 700 && id < 800) return 'neblina'
  if (id === 800) return 'ensolarado'
  if (id === 801 || id === 802) return 'parcialmente-nublado'
  return 'nublado'
}

export function categorizarClima(dados: DadosClima): Clima[] {
  const categorias: Clima[] = []
  const { temperatura, umidade, condicao } = dados

  if (condicao === 'chuvoso' || condicao === 'tempestade') {
    categorias.push('chuvoso')
  }

  if (temperatura >= 28) {
    categorias.push(umidade >= 65 ? 'quente-umido' : 'quente-seco')
  } else if (temperatura >= 19) {
    categorias.push('ameno')
  } else if (temperatura >= 11) {
    categorias.push('frio')
  } else {
    categorias.push('muito-frio')
  }

  // Noturno baseado na hora local
  const hora = new Date().getHours()
  if (hora >= 18 || hora < 6) {
    categorias.push('noturno')
  }

  return categorias
}

export function getClimaLabel(clima: Clima): string {
  const labels: Record<Clima, string> = {
    'quente-seco': '☀️ Quente e Seco',
    'quente-umido': '🌊 Quente e Úmido',
    'ameno': '🌤️ Ameno',
    'frio': '🧥 Frio',
    'muito-frio': '❄️ Muito Frio',
    'chuvoso': '🌧️ Chuvoso',
    'noturno': '🌙 Noturno',
  }
  return labels[clima] || clima
}

export function getOcasiaoLabel(ocasiao: string): string {
  const labels: Record<string, string> = {
    'casual': 'Casual / Dia a dia',
    'trabalho': 'Trabalho / Escritório',
    'encontro-romantico': 'Encontro Romântico',
    'festa-noturna': 'Festa / Noite',
    'esporte': 'Esporte / Academia',
    'formal': 'Formal / Gala',
  }
  return labels[ocasiao] || ocasiao
}

export function getFamiliaLabel(familia: string): string {
  const labels: Record<string, string> = {
    'floral': '🌸 Floral',
    'oriental': '🕌 Oriental / Âmbar',
    'amadeirado': '🌲 Amadeirado',
    'citrico': '🍋 Cítrico',
    'aromatico': '🌿 Aromático',
    'aquatico': '🌊 Aquático / Marinho',
    'fougere': '🍃 Fougère',
    'gourmand': '🍫 Gourmand / Doce',
    'chipre': '🍂 Chipre',
  }
  return labels[familia] || familia
}
