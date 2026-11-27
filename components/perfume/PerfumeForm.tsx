'use client'

import React, { useState } from 'react'
import { Perfume, Concentracao, FamiliaOlfativa, Clima, Ocasiao } from '@/types'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sparkles, Loader2, Check } from 'lucide-react'
import { toast } from 'sonner'
import { getFamiliaLabel, getClimaLabel, getOcasiaoLabel } from '@/lib/clima'

interface PerfumeFormProps {
  perfumeInicial?: Perfume
  onSalvar: (dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>) => void
  onCancelar: () => void
}

const FAMILIAS: FamiliaOlfativa[] = [
  'amadeirado', 'citrico', 'aquatico', 'oriental', 'floral', 'aromatico', 'fougere', 'gourmand', 'chipre'
]

const CLIMAS: Clima[] = [
  'quente-seco', 'quente-umido', 'ameno', 'frio', 'muito-frio', 'chuvoso', 'noturno'
]

const OCASIOES: Ocasiao[] = [
  'casual', 'trabalho', 'encontro-romantico', 'festa-noturna', 'esporte', 'formal'
]

const CONCENTRACOES: Concentracao[] = ['EDT', 'EDP', 'Parfum', 'EDC', 'Extrait', 'Splash']

export function PerfumeForm({ perfumeInicial, onSalvar, onCancelar }: PerfumeFormProps) {
  const [nome, setNome] = useState(perfumeInicial?.nome || '')
  const [marca, setMarca] = useState(perfumeInicial?.marca || '')
  const [ano, setAno] = useState<number | undefined>(perfumeInicial?.ano)
  const [concentracao, setConcentracao] = useState<Concentracao>(perfumeInicial?.concentracao || 'EDP')
  const [familia, setFamilia] = useState<FamiliaOlfativa>(perfumeInicial?.familia || 'amadeirado')
  const [notasTopo, setNotasTopo] = useState(perfumeInicial?.notas.topo.join(', ') || '')
  const [notasCoracao, setNotasCoracao] = useState(perfumeInicial?.notas.coracao.join(', ') || '')
  const [notasBase, setNotasBase] = useState(perfumeInicial?.notas.base.join(', ') || '')
  const [climasIdeais, setClimasIdeais] = useState<Clima[]>(perfumeInicial?.climasIdeais || ['ameno'])
  const [ocasioes, setOcasioes] = useState<Ocasiao[]>(perfumeInicial?.ocasioes || ['casual', 'trabalho'])
  const [intensidade, setIntensidade] = useState<1 | 2 | 3 | 4 | 5>(perfumeInicial?.intensidade || 3)
  const [sillage, setSillage] = useState<1 | 2 | 3 | 4 | 5>(perfumeInicial?.sillage || 3)
  const [duracaoEstimada, setDuracaoEstimada] = useState<number>(perfumeInicial?.duracaoEstimada || 8)
  const [descricao, setDescricao] = useState(perfumeInicial?.descricao || '')
  const [notasPessoais, setNotasPessoais] = useState(perfumeInicial?.notasPessoais || '')
  const [emoji, setEmoji] = useState(perfumeInicial?.emoji || '✨')

  const [buscandoIA, setBuscandoIA] = useState(false)
  const [preenchidoComIA, setPreenchidoComIA] = useState(false)

  const handlePreencherComIA = async () => {
    if (!nome.trim()) {
      toast.error('Digite pelo menos o nome do perfume para a IA consultar!')
      return
    }

    try {
      setBuscandoIA(true)
      const res = await fetch('/api/perfume-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: nome.trim(), marca: marca.trim() })
      })

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        throw new Error(errJson.error || 'Erro ao buscar dados com IA')
      }

      const dados = await res.json()

      if (dados.nome) setNome(dados.nome)
      if (dados.marca) setMarca(dados.marca)
      if (dados.ano) setAno(dados.ano)
      if (dados.concentracao) setConcentracao(dados.concentracao)
      if (dados.familia) setFamilia(dados.familia)
      if (dados.notas?.topo) setNotasTopo(dados.notas.topo.join(', '))
      if (dados.notas?.coracao) setNotasCoracao(dados.notas.coracao.join(', '))
      if (dados.notas?.base) setNotasBase(dados.notas.base.join(', '))
      if (dados.climasIdeais && Array.isArray(dados.climasIdeais)) setClimasIdeais(dados.climasIdeais)
      if (dados.ocasioes && Array.isArray(dados.ocasioes)) setOcasioes(dados.ocasioes)
      if (dados.intensidade) setIntensidade(dados.intensidade)
      if (dados.sillage) setSillage(dados.sillage)
      if (dados.duracaoEstimada) setDuracaoEstimada(dados.duracaoEstimada)
      if (dados.descricao) setDescricao(dados.descricao)
      if (dados.emoji) setEmoji(dados.emoji)

      setPreenchidoComIA(true)
      toast.success('Dados preenchidos com inteligência artificial! Você pode revisar e ajustar tudo.')
    } catch (err: any) {
      toast.error(err?.message || 'Falha ao buscar com IA. Preencha manualmente.')
    } finally {
      setBuscandoIA(false)
    }
  }

  const toggleClima = (c: Clima) => {
    setClimasIdeais(prev =>
      prev.includes(c) ? prev.filter(item => item !== c) : [...prev, c]
    )
  }

  const toggleOcasiao = (o: Ocasiao) => {
    setOcasioes(prev =>
      prev.includes(o) ? prev.filter(item => item !== o) : [...prev, o]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!nome.trim() || !marca.trim()) {
      toast.error('Preencha pelo menos o nome e a marca do perfume!')
      return
    }

    const parseNotas = (str: string) =>
      str.split(',').map(s => s.trim()).filter(Boolean)

    onSalvar({
      nome: nome.trim(),
      marca: marca.trim(),
      ano: ano || undefined,
      concentracao,
      familia,
      notas: {
        topo: parseNotas(notasTopo).length ? parseNotas(notasTopo) : ['Notas frescas'],
        coracao: parseNotas(notasCoracao).length ? parseNotas(notasCoracao) : ['Notas florais/aromáticas'],
        base: parseNotas(notasBase).length ? parseNotas(notasBase) : ['Notas amadeiradas']
      },
      climasIdeais: climasIdeais.length ? climasIdeais : ['ameno'],
      ocasioes: ocasioes.length ? ocasioes : ['casual'],
      intensidade,
      sillage,
      duracaoEstimada: Number(duracaoEstimada) || 8,
      descricao: descricao.trim() || `Perfume ${nome} da casa ${marca}.`,
      notasPessoais: notasPessoais.trim() || undefined,
      emoji: emoji || '✨'
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-sm">
      {/* Botão de Preenchimento Automático por IA */}
      <div className="rounded-xl border border-gold-500/40 bg-gold-500/5 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-gold-500/20 flex items-center justify-center text-gold-500">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-foreground text-xs sm:text-sm">
              Auto-preenchimento Inteligente
            </p>
            <p className="text-xs text-muted-foreground">
              Digite o nome do perfume e a IA preencherá as notas, climas e detalhes.
            </p>
          </div>
        </div>

        <Button
          type="button"
          onClick={handlePreencherComIA}
          disabled={buscandoIA || !nome.trim() || !marca.trim()}
          variant="goldGlow"
          size="sm"
          className="w-full sm:w-auto text-xs shrink-0"
          title={!nome.trim() || !marca.trim() ? 'Preencha o nome e a marca primeiro' : undefined}
        >
          {buscandoIA ? (
            <>
              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
              Consultando IA...
            </>
          ) : preenchidoComIA ? (
            <>
              <Check className="mr-1.5 h-3.5 w-3.5" />
              Atualizar com IA
            </>
          ) : (
            <>
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Preencher com IA
            </>
          )}
        </Button>
      </div>

      {/* Nome e Marca */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="nome">Nome do Perfume *</Label>
          <Input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Sauvage, Bleu, Aventus..."
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="marca">Casa / Marca *</Label>
          <Input
            id="marca"
            value={marca}
            onChange={(e) => setMarca(e.target.value)}
            placeholder="Ex: Dior, Chanel, Creed..."
            required
          />
        </div>
      </div>

      {/* Ano, Concentração, Emoji */}
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="ano">Ano</Label>
          <Input
            id="ano"
            type="number"
            value={ano || ''}
            onChange={(e) => setAno(e.target.value ? Number(e.target.value) : undefined)}
            placeholder="Ex: 2018"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="concentracao">Concentração</Label>
          <select
            id="concentracao"
            value={concentracao}
            onChange={(e) => setConcentracao(e.target.value as Concentracao)}
            className="flex h-10 w-full rounded-lg border border-input bg-background/50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            {CONCENTRACOES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="emoji">Emoji Frasco</Label>
          <Input
            id="emoji"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            placeholder="🌸"
            className="text-center text-lg"
          />
        </div>
      </div>

      {/* Família Olfativa */}
      <div className="space-y-1.5">
        <Label>Família Olfativa</Label>
        <div className="flex flex-wrap gap-1.5">
          {FAMILIAS.map(f => (
            <button
              type="button"
              key={f}
              onClick={() => setFamilia(f)}
              className={`text-xs px-2.5 py-1 rounded-full transition-all border ${
                familia === f
                  ? 'bg-gold-500 text-black font-semibold border-gold-500 shadow-sm shadow-gold-500/20'
                  : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
              }`}
            >
              {getFamiliaLabel(f)}
            </button>
          ))}
        </div>
      </div>

      {/* Pirâmide de Notas */}
      <div className="space-y-3 p-3.5 rounded-xl bg-muted/20 border border-border/60">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
          Pirâmide Olfativa (separe por vírgulas)
        </p>

        <div className="space-y-1.5">
          <Label htmlFor="notasTopo" className="text-xs">Notas de Topo (Saída)</Label>
          <Input
            id="notasTopo"
            value={notasTopo}
            onChange={(e) => setNotasTopo(e.target.value)}
            placeholder="Bergamota, Pimenta, Limão..."
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notasCoracao" className="text-xs">Notas de Coração (Corpo)</Label>
          <Input
            id="notasCoracao"
            value={notasCoracao}
            onChange={(e) => setNotasCoracao(e.target.value)}
            placeholder="Lavanda, Gerânio, Pimenta Rosa..."
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notasBase" className="text-xs">Notas de Base (Fundo)</Label>
          <Input
            id="notasBase"
            value={notasBase}
            onChange={(e) => setNotasBase(e.target.value)}
            placeholder="Ambroxan, Cedro, Ládano..."
          />
        </div>
      </div>

      {/* Climas Ideais */}
      <div className="space-y-1.5">
        <Label>Climas Recomendados para Uso</Label>
        <div className="flex flex-wrap gap-1.5">
          {CLIMAS.map(c => {
            const selected = climasIdeais.includes(c)
            return (
              <button
                type="button"
                key={c}
                onClick={() => toggleClima(c)}
                className={`text-xs px-2.5 py-1 rounded-full transition-all border ${
                  selected
                    ? 'bg-gold-500/20 border-gold-500 text-gold-600 dark:text-gold-300 font-semibold'
                    : 'bg-muted/30 border-border text-muted-foreground hover:bg-muted'
                }`}
              >
                {getClimaLabel(c)}
              </button>
            )
          })}
        </div>
      </div>

      {/* Ocasiões */}
      <div className="space-y-1.5">
        <Label>Ocasiões Ideais</Label>
        <div className="flex flex-wrap gap-1.5">
          {OCASIOES.map(o => {
            const selected = ocasioes.includes(o)
            return (
              <button
                type="button"
                key={o}
                onClick={() => toggleOcasiao(o)}
                className={`text-xs px-2.5 py-1 rounded-full transition-all border ${
                  selected
                    ? 'bg-gold-500/20 border-gold-500 text-gold-600 dark:text-gold-300 font-semibold'
                    : 'bg-muted/30 border-border text-muted-foreground hover:bg-muted'
                }`}
              >
                {getOcasiaoLabel(o)}
              </button>
            )
          })}
        </div>
      </div>

      {/* Intensidade, Sillage e Duração */}
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="intensidade" className="text-xs">Intensidade (1-5)</Label>
          <select
            id="intensidade"
            value={intensidade}
            onChange={(e) => setIntensidade(Number(e.target.value) as any)}
            className="flex h-10 w-full rounded-lg border border-input bg-background/50 px-3 py-2 text-sm"
          >
            {[1, 2, 3, 4, 5].map(v => (
              <option key={v} value={v}>{v} {v === 1 ? '(Suave)' : v === 5 ? '(Potente)' : ''}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sillage" className="text-xs">Sillage / Rastro (1-5)</Label>
          <select
            id="sillage"
            value={sillage}
            onChange={(e) => setSillage(Number(e.target.value) as any)}
            className="flex h-10 w-full rounded-lg border border-input bg-background/50 px-3 py-2 text-sm"
          >
            {[1, 2, 3, 4, 5].map(v => (
              <option key={v} value={v}>{v} {v === 1 ? '(Íntimo)' : v === 5 ? '(Marcante)' : ''}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="duracao" className="text-xs">Duração (Horas)</Label>
          <Input
            id="duracao"
            type="number"
            value={duracaoEstimada}
            onChange={(e) => setDuracaoEstimada(Number(e.target.value))}
            min={1}
            max={48}
          />
        </div>
      </div>

      {/* Descrição e Notas Pessoais */}
      <div className="space-y-1.5">
        <Label htmlFor="descricao">Descrição Poética</Label>
        <textarea
          id="descricao"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-input bg-background/50 p-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          placeholder="Descrição refinada da fragrância..."
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notasPessoais">Suas Impressões Pessoais (Opcional)</Label>
        <textarea
          id="notasPessoais"
          value={notasPessoais}
          onChange={(e) => setNotasPessoais(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-input bg-background/50 p-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          placeholder="Ex: Ótimo para assinar reuniões; recebo muitos elogios..."
        />
      </div>

      {/* Botões de Ação */}
      <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
        <Button type="button" variant="ghost" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" variant="goldGlow">
          Salvar na Coleção
        </Button>
      </div>
    </form>
  )
}
