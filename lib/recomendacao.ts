import { Perfume, DadosClima, RecomendacaoDia, Clima } from '@/types'
import { categorizarClima } from './clima'

export function calcularScore(perfume: Perfume, climasAtuais: Clima[], dadosClima: DadosClima): number {
  let score = 30 // Base inicial de apreciação

  // 1. Compatibilidade de clima (até +40 pontos)
  const matches = perfume.climasIdeais.filter(c => climasAtuais.includes(c))
  if (matches.length > 0) {
    score += (matches.length / climasAtuais.length) * 40
  }

  const ehNoite = climasAtuais.includes('noturno')
  const ehFrio = climasAtuais.includes('frio') || climasAtuais.includes('muito-frio')
  const ehCalor = climasAtuais.includes('quente-seco') || climasAtuais.includes('quente-umido')

  // 2. Adequação de intensidade ao clima
  if (ehCalor) {
    if (perfume.intensidade <= 3) score += 15 // perfumes mais leves brilham no calor
    if (perfume.intensidade >= 4) score -= 15 // muito pesados podem sufocar
    if (perfume.familia === 'citrico' || perfume.familia === 'aquatico' || perfume.familia === 'aromatico') {
      score += 15
    }
  }

  if (ehFrio) {
    if (perfume.intensidade >= 3) score += 15 // perfumes mais encorpados brilham no frio
    if (perfume.familia === 'oriental' || perfume.familia === 'amadeirado' || perfume.familia === 'gourmand') {
      score += 15
    }
  }

  // 3. Noturno vs Diurno
  if (ehNoite && (perfume.ocasioes.includes('festa-noturna') || perfume.ocasioes.includes('encontro-romantico') || perfume.climasIdeais.includes('noturno'))) {
    score += 10
  }

  // 4. Clima chuvoso
  if (climasAtuais.includes('chuvoso') && (perfume.familia === 'amadeirado' || perfume.familia === 'chipre' || perfume.climasIdeais.includes('chuvoso'))) {
    score += 10
  }

  return Math.min(Math.max(Math.round(score), 15), 100)
}

export function gerarRecomendacoesLocais(
  perfumes: Perfume[],
  clima: DadosClima,
  limite = 3
): RecomendacaoDia[] {
  if (perfumes.length === 0) return []

  const climasAtuais = categorizarClima(clima)

  const pontuados = perfumes
    .map(p => {
      const score = calcularScore(p, climasAtuais, clima)
      return {
        perfume: p,
        score,
        destaque: gerarDestaquePadrao(p, clima),
        motivo: gerarMotivoPadrao(p, clima, climasAtuais),
      }
    })
    .sort((a, b) => b.score - a.score)

  return pontuados.slice(0, limite)
}

function gerarDestaquePadrao(p: Perfume, clima: DadosClima): string {
  if (clima.temperatura >= 26) return `Frescor equilibrado para os ${Math.round(clima.temperatura)}°C de hoje.`
  if (clima.temperatura <= 18) return `Aquecimento sofisticado e presença marcante.`
  return `Harmonia perfeita com a atmosfera amena do dia.`
}

function gerarMotivoPadrao(p: Perfume, clima: DadosClima, climas: Clima[]): string {
  const familia = p.familia.toUpperCase()
  return `Com temperatura de ${Math.round(clima.temperatura)}°C e sensação de ${Math.round(clima.sensacaoTermica)}°C, as notas de ${p.notas.topo.slice(0, 2).join(' e ')} vão se desenvolver com excelente projeção e conforto.`
}
