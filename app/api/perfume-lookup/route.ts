import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const { nome, marca } = await req.json().catch(() => ({}))

    if (!nome || !nome.trim()) {
      return NextResponse.json({ error: 'Nome do perfume é obrigatório' }, { status: 400 })
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'Chave GEMINI_API_KEY não configurada no servidor' }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)

    const prompt = `
Você é o maior sommelier e especialista em perfumaria internacional.
O usuário quer cadastrar o perfume "${nome}" ${marca ? `da marca "${marca}"` : ''}.

Pesquise ou deduza com máxima fidelidade os dados técnicos desta fragrância e retorne EXCLUSIVAMENTE um objeto JSON válido (sem tags markdown de bloco, sem explicações adicionais):

{
  "nome": "${nome}",
  "marca": "${marca || 'Marca Correspondente'}",
  "ano": 2020,
  "concentracao": "EDP",
  "familia": "amadeirado",
  "notas": {
    "topo": ["Nota 1", "Nota 2", "Nota 3"],
    "coracao": ["Nota 4", "Nota 5"],
    "base": ["Nota 6", "Nota 7", "Nota 8"]
  },
  "climasIdeais": ["ameno", "frio", "noturno"],
  "ocasioes": ["encontro-romantico", "trabalho", "formal"],
  "intensidade": 4,
  "sillage": 4,
  "duracaoEstimada": 8,
  "descricao": "Texto sofisticado e elegante descrevendo a atmosfera e sensação do perfume em português (2 a 3 frases).",
  "emoji": "✨"
}

REGRAS RÍGIDAS DE VALORES:
- "concentracao" DEVE ser uma de: "EDT", "EDP", "Parfum", "EDC", "Extrait", "Splash"
- "familia" DEVE ser uma de: "floral", "oriental", "amadeirado", "citrico", "aromatico", "aquatico", "fougere", "gourmand", "chipre"
- "climasIdeais" array contendo opções válidas: "quente-seco", "quente-umido", "ameno", "frio", "muito-frio", "chuvoso", "noturno"
- "ocasioes" array contendo opções válidas: "casual", "trabalho", "encontro-romantico", "festa-noturna", "esporte", "formal"
- "intensidade" inteiro de 1 a 5
- "sillage" inteiro de 1 a 5
- "duracaoEstimada" número inteiro de horas (ex: 7, 8, 10, 12)
- "emoji" escolha um emoji que combine perfeitamente (ex: 🌹, 🌊, 🌲, 🍋, 🍫, 💎, 🌙, 👑, 🔥, 🍃)
`

    // Lista de modelos ordenada por disponibilidade e estabilidade na conta
    const modelos = ['gemini-3.5-flash', 'gemini-2.5-flash-lite', 'gemini-3.8-flash']
    let ultimoErro: any = null
    let rawText: string | null = null

    for (const nomeModelo of modelos) {
      try {
        const model = genAI.getGenerativeModel({ model: nomeModelo })

        // Timeout generoso de 25 segundos para não abortar chamadas legítimas
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error(`Timeout de 25s excedido no modelo ${nomeModelo}`)), 25000)
        })

        const response: any = await Promise.race([
          model.generateContent(prompt),
          timeoutPromise
        ])

        rawText = response.response.text().trim()
        if (rawText) break
      } catch (err: any) {
        ultimoErro = err
        console.warn(`Tentativa no modelo ${nomeModelo} falhou:`, err?.message)
        // Se for 429 ou 503, tenta o próximo modelo da lista
      }
    }

    if (!rawText) {
      throw ultimoErro || new Error('Não foi possível obter resposta de nenhum modelo Gemini')
    }

    // Limpar blocos de código se a IA colocar
    rawText = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()

    const parsed = JSON.parse(rawText)
    return NextResponse.json(parsed)
  } catch (error: any) {
    console.error('Erro detalhado no perfume-lookup:', error)
    return NextResponse.json(
      { 
        error: error?.message || 'Falha ao processar perfume com IA',
        status: 500,
        detalhes: error?.stack || error?.toString()
      },
      { status: 500 }
    )
  }
}
