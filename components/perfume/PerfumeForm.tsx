'use client'

import React, { useState } from 'react'
import { Perfume, Concentracao, FamiliaOlfativa, Clima, Ocasiao } from '@/types'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2, Info } from 'lucide-react'
import { toast } from 'sonner'
import { getFamiliaLabel, getClimaLabel, getOcasiaoLabel } from '@/lib/clima'

interface PerfumeFormProps {
  perfumeInicial?: Perfume
  onSalvar: (dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void> | void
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

const EMOJIS_RAPIDOS = ['✨', '🌹', '🍋', '🌊', '🌲', '🍫', '💎', '🌙', '🔥', '👑', '🌿', '🪵']

export function PerfumeForm({ perfumeInicial, onSalvar, onCancelar }: PerfumeFormProps) {
  const isEdicao = !!perfumeInicial

  const [nome, setNome] = useState(perfumeInicial?.nome || '')
  const [marca, setMarca] = useState(perfumeInicial?.marca || '')
  const [concentracao, setConcentracao] = useState<Concentracao>(perfumeInicial?.concentracao || 'EDP')
  const [emoji, setEmoji] = useState(perfumeInicial?.emoji || '✨')

  // Campos adicionais presentes apenas na edição ou preenchidos pela IA
  const [ano, setAno] = useState<number | undefined>(perfumeInicial?.ano)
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

  const [salvando, setSalvando] = useState(false)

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

  const parseNotas = (str: string) =>
    str.split(',').map(s => s.trim()).filter(Boolean)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!nome.trim() || !marca.trim()) {
      toast.error('Preencha o nome e a marca do perfume!')
      return
    }

    try {
      setSalvando(true)

      // Se for edição, salva diretamente os dados ajustados pelo usuário
      if (isEdicao) {
        await onSalvar({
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
        return
      }

      // Se for novo cadastro: a IA preenche o restante das informações
      const res = await fetch('/api/perfume-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: nome.trim(), marca: marca.trim() })
      })

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        const msg = errJson.error || errJson.detalhes || `Erro HTTP ${res.status}`
        console.error('Erro na API de IA:', errJson)
        toast.error(`Perfume não cadastrado: ${msg}`)
        return
      }

      const dadosIA = await res.json()

      const dadosFinais: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'> = {
        nome: nome.trim(),
        marca: marca.trim(),
        ano: dadosIA?.ano || undefined,
        concentracao: concentracao,
        familia: dadosIA?.familia || 'amadeirado',
        notas: {
          topo: dadosIA?.notas?.topo?.length ? dadosIA.notas.topo : ['Notas frescas', 'Cítricos'],
          coracao: dadosIA?.notas?.coracao?.length ? dadosIA.notas.coracao : ['Notas aromáticas', 'Especiarias'],
          base: dadosIA?.notas?.base?.length ? dadosIA.notas.base : ['Notas amadeiradas', 'Âmbar']
        },
        climasIdeais: dadosIA?.climasIdeais?.length ? dadosIA.climasIdeais : ['ameno', 'noturno'],
        ocasioes: dadosIA?.ocasioes?.length ? dadosIA.ocasioes : ['casual', 'trabalho'],
        intensidade: (dadosIA?.intensidade >= 1 && dadosIA?.intensidade <= 5) ? dadosIA.intensidade : 3,
        sillage: (dadosIA?.sillage >= 1 && dadosIA?.sillage <= 5) ? dadosIA.sillage : 3,
        duracaoEstimada: Number(dadosIA?.duracaoEstimada) || 8,
        descricao: dadosIA?.descricao || `Fragrância elegante ${nome.trim()} da casa ${marca.trim()}.`,
        notasPessoais: undefined,
        emoji: emoji || dadosIA?.emoji || '✨'
      }

      await onSalvar(dadosFinais)
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao salvar perfume.')
    } finally {
      setSalvando(false)
    }
  }

  // MODO CADASTRO RÁPIDO (Apenas Nome, Marca, Concentração e Emoji)
  if (!isEdicao) {
    return (
      <form onSubmit={handleSubmit} className="space-y-5 text-sm">
        {/* Banner Informativo sobre a IA */}
        <div className="rounded-xl border border-gold-500/30 bg-gold-500/5 p-3.5 flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-gold-500/15 flex items-center justify-center text-gold-500 shrink-0 mt-0.5">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="space-y-0.5">
            <p className="font-semibold text-foreground text-xs sm:text-sm">
              Preenchimento Inteligente Automático
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Informe apenas o nome, a marca, a concentração e o emoji. Ao clicar em salvar, a Inteligência Artificial pesquisará a pirâmide olfativa, notas de saída, corpo, fixação e climas ideais para você.
            </p>
          </div>
        </div>

        {/* Nome do Perfume e Marca */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="nome">Nome do Perfume *</Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Sauvage, Bleu, Aventus, Terre d'Hermès..."
              required
              disabled={salvando}
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="marca">Casa / Marca *</Label>
            <Input
              id="marca"
              value={marca}
              onChange={(e) => setMarca(e.target.value)}
              placeholder="Ex: Dior, Chanel, Creed, Hermès, Natura..."
              required
              disabled={salvando}
            />
          </div>
        </div>

        {/* Concentração e Emoji */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="concentracao">Concentração</Label>
            <select
              id="concentracao"
              value={concentracao}
              onChange={(e) => setConcentracao(e.target.value as Concentracao)}
              disabled={salvando}
              className="flex h-10 w-full rounded-lg border border-input bg-background/50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              {CONCENTRACOES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="emoji">Emoji do Frasco</Label>
            <Input
              id="emoji"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              placeholder="✨"
              disabled={salvando}
              className="text-center text-lg h-10"
            />
          </div>
        </div>

        {/* Seleção Rápida de Emoji */}
        <div className="space-y-1">
          <span className="text-[11px] text-muted-foreground">Sugestões de emoji:</span>
          <div className="flex flex-wrap gap-1.5">
            {EMOJIS_RAPIDOS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                disabled={salvando}
                className={`h-8 w-8 rounded-lg border text-base flex items-center justify-center transition-all ${
                  emoji === em
                    ? 'border-gold-500 bg-gold-500/20 scale-110'
                    : 'border-border/60 hover:bg-muted/50'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        {/* Ações */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancelar}
            disabled={salvando}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="goldGlow"
            disabled={salvando || !nome.trim() || !marca.trim()}
            className="gap-2"
          >
            {salvando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Consultando IA e salvando...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Salvar Perfume</span>
              </>
            )}
          </Button>
        </div>
      </form>
    )
  }

  // MODO EDIÇÃO COMPLETA (Permite ao usuário editar todas as características)
  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-sm">
      <div className="rounded-xl border border-border/80 bg-muted/20 p-3 flex items-center gap-2.5 text-xs text-muted-foreground">
        <Info className="h-4 w-4 text-gold-500 shrink-0" />
        <span>Edite as informações e notas do perfume. As alterações serão salvas diretamente no banco de dados.</span>
      </div>

      {/* Nome e Marca */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="nome">Nome do Perfume *</Label>
          <Input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Sauvage..."
            required
            disabled={salvando}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="marca">Casa / Marca *</Label>
          <Input
            id="marca"
            value={marca}
            onChange={(e) => setMarca(e.target.value)}
            placeholder="Ex: Dior..."
            required
            disabled={salvando}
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
            disabled={salvando}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="concentracao">Concentração</Label>
          <select
            id="concentracao"
            value={concentracao}
            onChange={(e) => setConcentracao(e.target.value as Concentracao)}
            disabled={salvando}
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
            disabled={salvando}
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
              disabled={salvando}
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
            disabled={salvando}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notasCoracao" className="text-xs">Notas de Coração (Corpo)</Label>
          <Input
            id="notasCoracao"
            value={notasCoracao}
            onChange={(e) => setNotasCoracao(e.target.value)}
            placeholder="Lavanda, Gerânio, Pimenta Rosa..."
            disabled={salvando}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notasBase" className="text-xs">Notas de Base (Fundo)</Label>
          <Input
            id="notasBase"
            value={notasBase}
            onChange={(e) => setNotasBase(e.target.value)}
            placeholder="Ambroxan, Cedro, Ládano..."
            disabled={salvando}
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
                disabled={salvando}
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
                disabled={salvando}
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
            disabled={salvando}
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
            disabled={salvando}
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
            disabled={salvando}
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
          disabled={salvando}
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
          disabled={salvando}
          className="w-full rounded-lg border border-input bg-background/50 p-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          placeholder="Ex: Ótimo para assinar reuniões; recebo muitos elogios..."
        />
      </div>

      {/* Botões de Ação */}
      <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancelar}
          disabled={salvando}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="goldGlow"
          disabled={salvando}
        >
          {salvando ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            'Salvar Alterações'
          )}
        </Button>
      </div>
    </form>
  )
}
