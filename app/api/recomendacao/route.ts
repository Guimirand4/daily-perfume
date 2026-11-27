import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { Perfume, DadosClima } from '@/types'
import { categorizarClima } from '@/lib/clima'
import { gerarRecomendacoesLocais } from '@/lib/recomendacao'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const { perfumes, clima }: { perfumes: Perfume[]; clima: DadosClima } = await req.json()

    if (!perfumes || perfumes.length === 0) {
      return NextResponse.json([])
    }

    if (!clima) {
      return NextResponse.json({ error: 'Dados de clima necessários' }, { status: 400 })
    }

    // Pré-calcula os melhores candidatos locais
    const candidatosLocais = gerarRecomendacoesLocais(perfumes, clima, 4)

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      // Se não tiver chave, devolve recomendações locais funcionais com sucesso
      return NextResponse.json(candidatosLocais)
    }

    try {
      const genAI = new GoogleGenerativeAI(apiKey)
      const climasCategorizados = categorizarClima(clima).join(', ')

      const prompt = `
Você é um consultor e perfumista de luxo de alta classe.
Condições climáticas reais de hoje:
- Localização: ${clima.cidade}, ${clima.pais}
- Temperatura atual: ${clima.temperatura}°C (Sensação térmica: ${clima.sensacaoTermica}°C)
- Umidade do ar: ${clima.umidade}%
- Céu e atmosfera: ${clima.descricao} (Vento: ${clima.vento} km/h)
- Perfil climático categorizado: ${climasCategorizados}

Candidatos selecionados da coleção pessoal do usuário:
${candidatosLocais
  .map(
    (c, i) =>
      `[${i + 1}] ID: "${c.perfume.id}" | Nome: "${c.perfume.nome}" (${c.perfume.marca}) | Concentração: ${c.perfume.concentracao} | Família: ${c.perfume.familia} | Notas de Topo: ${c.perfume.notas.topo.join(', ')} | Notas de Fundo: ${c.perfume.notas.base.join(', ')} | Intensidade: ${c.perfume.intensidade}/5`
  )
  .join('\n')}

Sua missão:
Para cada um dos perfumes acima, gere uma análise refinada de recomendação explicando porque usá-lo com a temperatura e umidade exata de hoje.
Retorne EXCLUSIVAMENTE um array JSON puro (sem markdown, sem \`\`\`json):

[
  {
    "id": "id-do-perfume",
    "score": 95,
    "destaque": "Frase curta poética de destaque (ex: Frescor cítrico vibrante que corta a umidade do ar)",
    "motivo": "2 a 3 frases elegantes explicando como as notas olfativas reagem com a temperatura de ${clima.temperatura}°C e a umidade de ${clima.umidade}% de hoje."
  }
]
`

      const modelos = ['gemini-3.5-flash', 'gemini-2.5-flash-lite', 'gemini-3.8-flash']
      let text: string | null = null

      for (const nomeModelo of modelos) {
        try {
          const model = genAI.getGenerativeModel({ model: nomeModelo })
          const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Timeout no Gemini para recomendações')), 20000)
          })

          const response: any = await Promise.race([
            model.generateContent(prompt),
            timeoutPromise
          ])

          text = response.response.text().trim()
          if (text) break
        } catch (e) {
          console.warn(`Recomendação com ${nomeModelo} falhou:`, e)
        }
      }

      if (!text) {
        return NextResponse.json(candidatosLocais)
      }
      text = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()

      const analisesAI: Array<{ id: string; score?: number; destaque: string; motivo: string }> = JSON.parse(text)

      // Mescla a IA com os candidatos locais
      const resultadoFinal = candidatosLocais.map((item, idx) => {
        const aiMatch = analisesAI.find(a => a.id === item.perfume.id) || analisesAI[idx]
        return {
          perfume: item.perfume,
          score: typeof aiMatch?.score === 'number' ? aiMatch.score : item.score,
          destaque: aiMatch?.destaque || item.destaque,
          motivo: aiMatch?.motivo || item.motivo
        }
      })

      return NextResponse.json(resultadoFinal)
    } catch (aiErr) {
      console.warn('Erro ao chamar Gemini na recomendação, usando fallback local:', aiErr)
      return NextResponse.json(candidatosLocais)
    }
  } catch (error: any) {
    console.error('Erro na rota de recomendação:', error)
    return NextResponse.json(
      { error: error?.message || 'Falha ao gerar recomendações' },
      { status: 500 }
    )
  }
}
