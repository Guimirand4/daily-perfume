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
  onSalvar: (dados: any) => Promise<void> | void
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

  // Campos adicionais da edição completa
  const [ano, setAno] = useState<number | undefined>(perfumeInicial?.ano)
  const [familia, setFamilia] = useState<FamiliaOlfativa>(perfumeInicial?.familia || 'amadeirado')
  const [notasTopo, setNotasTopo] = useState(perfumeInicial?.notas?.topo?.join(', ') || '')
  const [notasCoracao, setNotasCoracao] = useState(perfumeInicial?.notas?.coracao?.join(', ') || '')
  const [notasBase, setNotasBase] = useState(perfumeInicial?.notas?.base?.join(', ') || '')
  const [climasIdeais, setClimasIdeais] = useState<Clima[]>(perfumeInicial?.climasIdeais || ['ameno'])
  const [ocasioes, setOcasioes] = useState<Ocasiao[]>(perfumeInicial?.ocasioes || ['casual', 'trabalho'])
  const [intensidade, setIntensidade] = useState<1 | 2 | 3 | 4 | 5>(perfumeInicial?.intensidade || 3)
  const [sillage, setSillage] = useState<1 | 2 | 3 | 4 | 5>(perfumeInicial?.sillage || 3)
  const [duracaoEstimada, setDuracaoEstimada] = useState<number>(perfumeInicial?.duracaoEstimada || 8)
  const [descricao, setDescricao] = useState(perfumeInicial?.descricao || '')
  const [notasPessoais, setNotasPessoais] = useState(perfumeInicial?.notasPessoais || '')

  const [salvandoEdicao, setSalvandoEdicao] = useState(false)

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

    if (isEdicao) {
      // Modo edição: salva e aguarda
      setSalvandoEdicao(true)
      try {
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
      } finally {
        setSalvandoEdicao(false)
      }
      return
    }

    // Modo novo cadastro: repassa os dados para o pai que fecha o modal imediatamente
    // e executa a busca com a IA em background enquanto a tela fica em loading
    onSalvar({
      nome: nome.trim(),
      marca: marca.trim(),
      concentracao,
      emoji: emoji || '✨'
    })
  }

  // MODO CADASTRO RÁPIDO (Apenas Nome, Marca, Concentração e Emoji)
  if (!isEdicao) {
    return (
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 text-sm">
        {/* Banner Informativo */}
        <div className="rounded-xl border border-gold-500/30 bg-gold-500/5 p-3 sm:p-3.5 flex items-start gap-2.5 sm:gap-3">
          <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-gold-500/15 flex items-center justify-center text-gold-500 shrink-0 mt-0.5">
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <p className="font-semibold text-foreground text-xs sm:text-sm">
              Preenchimento Inteligente Automático
            </p>
            <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
              Informe nome, marca, concentração e emoji. Ao salvar, o pop-up fecha e a IA pesquisa as notas olfativas e climas ideais.
            </p>
          </div>
        </div>

        {/* Nome do Perfume e Marca */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="nome" className="text-xs sm:text-sm">Nome do Perfume *</Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Sauvage, Bleu, Aventus..."
              required
              className="h-11 sm:h-10 text-sm rounded-xl"
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="marca" className="text-xs sm:text-sm">Casa / Marca *</Label>
            <Input
              id="marca"
              value={marca}
              onChange={(e) => setMarca(e.target.value)}
              placeholder="Ex: Dior, Chanel, Creed..."
              required
              className="h-11 sm:h-10 text-sm rounded-xl"
            />
          </div>
        </div>

        {/* Concentração e Emoji */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="concentracao" className="text-xs sm:text-sm">Concentração</Label>
            <select
              id="concentracao"
              value={concentracao}
              onChange={(e) => setConcentracao(e.target.value as Concentracao)}
              className="flex h-11 sm:h-10 w-full rounded-xl border border-input bg-background/50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              {CONCENTRACOES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="emoji" className="text-xs sm:text-sm">Emoji do Frasco</Label>
            <Input
              id="emoji"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              placeholder="✨"
              className="text-center text-xl h-11 sm:h-10 rounded-xl"
            />
          </div>
        </div>

        {/* Seleção Rápida de Emoji */}
        <div className="space-y-1 pt-1">
          <span className="text-[11px] text-muted-foreground">Sugestões de emoji:</span>
          <div className="flex flex-wrap gap-1.5">
            {EMOJIS_RAPIDOS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                className={`h-9 w-9 sm:h-8 sm:w-8 rounded-xl border text-base flex items-center justify-center transition-all ${
                  emoji === em
                    ? 'border-gold-500 bg-gold-500/20 scale-110 shadow-sm'
                    : 'border-border/60 hover:bg-muted/50'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        {/* Ações */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2 pt-4 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancelar}
            className="w-full sm:w-auto h-11 sm:h-9 text-xs rounded-xl"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="goldGlow"
            disabled={!nome.trim() || !marca.trim()}
            className="w-full sm:w-auto gap-2 h-11 sm:h-9 text-xs sm:text-sm font-semibold rounded-xl shadow-md"
          >
            <Sparkles className="h-4 w-4" />
            <span>Salvar Perfume</span>
          </Button>
        </div>
      </form>
    )
  }

  // MODO EDIÇÃO COMPLETA
  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 text-sm">
      <div className="rounded-xl border border-border/80 bg-muted/20 p-3 flex items-center gap-2.5 text-xs text-muted-foreground">
        <Info className="h-4 w-4 text-gold-500 shrink-0" />
        <span>Edite as informações e notas. As alterações serão sincronizadas no banco de dados.</span>
      </div>

      {/* Nome e Marca */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="nome">Nome do Perfume *</Label>
          <Input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Sauvage..."
            required
            disabled={salvandoEdicao}
            className="h-10 text-sm rounded-xl"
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
            disabled={salvandoEdicao}
            className="h-10 text-sm rounded-xl"
          />
        </div>
      </div>

      {/* Ano, Concentração, Emoji */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="ano">Ano</Label>
          <Input
            id="ano"
            type="number"
            value={ano || ''}
            onChange={(e) => setAno(e.target.value ? Number(e.target.value) : undefined)}
            placeholder="Ex: 2018"
            disabled={salvandoEdicao}
            className="h-10 text-sm rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="concentracao">Concentração</Label>
          <select
            id="concentracao"
            value={concentracao}
            onChange={(e) => setConcentracao(e.target.value as Concentracao)}
            disabled={salvandoEdicao}
            className="flex h-10 w-full rounded-xl border border-input bg-background/50 px-2 sm:px-3 py-2 text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            {CONCENTRACOES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="emoji">Emoji</Label>
          <Input
            id="emoji"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            placeholder="🌸"
            disabled={salvandoEdicao}
            className="text-center text-lg h-10 rounded-xl"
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
              disabled={salvandoEdicao}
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
            disabled={salvandoEdicao}
            className="h-9 text-xs rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notasCoracao" className="text-xs">Notas de Coração (Corpo)</Label>
          <Input
            id="notasCoracao"
            value={notasCoracao}
            onChange={(e) => setNotasCoracao(e.target.value)}
            placeholder="Lavanda, Gerânio, Pimenta Rosa..."
            disabled={salvandoEdicao}
            className="h-9 text-xs rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notasBase" className="text-xs">Notas de Base (Fundo)</Label>
          <Input
            id="notasBase"
            value={notasBase}
            onChange={(e) => setNotasBase(e.target.value)}
            placeholder="Ambroxan, Cedro, Ládano..."
            disabled={salvandoEdicao}
            className="h-9 text-xs rounded-xl"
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
                disabled={salvandoEdicao}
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
                disabled={salvandoEdicao}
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
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="intensidade" className="text-xs">Intensidade (1-5)</Label>
          <select
            id="intensidade"
            value={intensidade}
            onChange={(e) => setIntensidade(Number(e.target.value) as any)}
            disabled={salvandoEdicao}
            className="flex h-10 w-full rounded-xl border border-input bg-background/50 px-2 sm:px-3 py-2 text-xs"
          >
            {[1, 2, 3, 4, 5].map(v => (
              <option key={v} value={v}>{v} {v === 1 ? '(Suave)' : v === 5 ? '(Forte)' : ''}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sillage" className="text-xs">Projeção (1-5)</Label>
          <select
            id="sillage"
            value={sillage}
            onChange={(e) => setSillage(Number(e.target.value) as any)}
            disabled={salvandoEdicao}
            className="flex h-10 w-full rounded-xl border border-input bg-background/50 px-2 sm:px-3 py-2 text-xs"
          >
            {[1, 2, 3, 4, 5].map(v => (
              <option key={v} value={v}>{v} {v === 1 ? '(Íntimo)' : v === 5 ? '(Alto)' : ''}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="duracao" className="text-xs">Fixação (h)</Label>
          <Input
            id="duracao"
            type="number"
            value={duracaoEstimada}
            onChange={(e) => setDuracaoEstimada(Number(e.target.value))}
            min={1}
            max={48}
            disabled={salvandoEdicao}
            className="h-10 text-xs rounded-xl"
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
          disabled={salvandoEdicao}
          className="w-full rounded-xl border border-input bg-background/50 p-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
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
          disabled={salvandoEdicao}
          className="w-full rounded-xl border border-input bg-background/50 p-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          placeholder="Ex: Ótimo para assinar reuniões; recebo muitos elogios..."
        />
      </div>

      {/* Botões de Ação */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2 pt-4 border-t border-border">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancelar}
          disabled={salvandoEdicao}
          className="w-full sm:w-auto h-11 sm:h-9 text-xs rounded-xl"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="goldGlow"
          disabled={salvandoEdicao}
          className="w-full sm:w-auto h-11 sm:h-9 text-xs sm:text-sm font-semibold rounded-xl shadow-md"
        >
          {salvandoEdicao ? (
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
