import { GoogleGenerativeAI } from '@google/generative-ai'

/**
 * Lista prioritária de todos os modelos compatíveis com o Free Tier.
 * A ordem prioriza os modelos mais recentes e potentes, caindo gradualmente
 * para os modelos mais leves conforme as cotas forem atingidas.
 */
export const MODELOS_FREE_TIER = [
  'gemini-3.8-flash',
  'gemini-3.5-flash',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash-lite',
]

export interface ResultadoGemini {
  texto: string
  modeloUsado: string
}

/**
 * Executa generateContent iterando automaticamente pelos modelos do Free Tier.
 * Se um modelo retornar 429 (quota excedida), 503 (alta demanda) ou timeout,
 * pula automaticamente para o próximo modelo da fila.
 */
export async function gerarConteudoComFallback(
  prompt: string,
  timeoutMs = 12000
): Promise<ResultadoGemini> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('Chave GEMINI_API_KEY não configurada no servidor')
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const erros: Array<{ modelo: string; erro: string }> = []

  for (const modelo of MODELOS_FREE_TIER) {
    try {
      const model = genAI.getGenerativeModel({ model: modelo })

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(
          () => reject(new Error(`Timeout de ${timeoutMs / 1000}s excedido no modelo ${modelo}`)),
          timeoutMs
        )
      })

      const response = await Promise.race([
        model.generateContent(prompt),
        timeoutPromise,
      ])

      const texto = response.response.text().trim()
      if (texto) {
        console.log(`[Gemini Fallback] Sucesso usando o modelo: ${modelo}`)
        return { texto, modeloUsado: modelo }
      }
    } catch (err: any) {
      const msgErro = err?.message || String(err)
      console.warn(`[Gemini Fallback] Modelo "${modelo}" indisponível: ${msgErro.slice(0, 100)}... Tentando próximo...`)
      erros.push({ modelo, erro: msgErro })
    }
  }

  const resumoErros = erros.map(e => `[${e.modelo}]: ${e.erro}`).join(' | ')
  throw new Error(`Todos os modelos do Free Tier falharam ou excederam cota: ${resumoErros}`)
}
