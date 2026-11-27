'use client'

import React, { useState, useMemo } from 'react'
import { usePerfumes } from '@/hooks/usePerfumes'
import { PerfumeCard } from '@/components/perfume/PerfumeCard'
import { PerfumeForm } from '@/components/perfume/PerfumeForm'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Search, 
  Sparkles, 
  SlidersHorizontal,
  Flame,
  X,
  Loader2
} from 'lucide-react'
import { toast } from 'sonner'
import { FamiliaOlfativa, Clima, Perfume } from '@/types'
import { getFamiliaLabel, getClimaLabel } from '@/lib/clima'
import { useCatalogando } from '@/hooks/useCatalogando'

const TODAS_FAMILIAS: FamiliaOlfativa[] = [
  'amadeirado', 'citrico', 'aquatico', 'oriental', 'floral', 'aromatico', 'fougere', 'gourmand', 'chipre'
]

const TODOS_CLIMAS: Clima[] = [
  'quente-seco', 'quente-umido', 'ameno', 'frio', 'muito-frio', 'chuvoso', 'noturno'
]

export default function ColecaoPage() {
  const { perfumes, carregando, criarPerfume, excluirPerfume } = usePerfumes()
  const { catalogando, isCatalogando, iniciarCatalogacao, finalizarCatalogacao } = useCatalogando()
  const [modalAberto, setModalAberto] = useState(false)
  
  const [busca, setBusca] = useState('')
  const [familiaFiltro, setFamiliaFiltro] = useState<string>('todas')
  const [climaFiltro, setClimaFiltro] = useState<string>('todos')
  const [ordenacao, setOrdenacao] = useState<'recentes' | 'nome' | 'intensidade' | 'duracao'>('recentes')

  const perfumesFiltrados = useMemo(() => {
    return perfumes
      .filter((p) => {
        // Busca textual
        const termo = busca.toLowerCase()
        const matchNome = p.nome.toLowerCase().includes(termo)
        const matchMarca = p.marca.toLowerCase().includes(termo)
        const matchNotas = [
          ...p.notas.topo,
          ...p.notas.coracao,
          ...p.notas.base
        ].some(n => n.toLowerCase().includes(termo))

        if (busca && !matchNome && !matchMarca && !matchNotas) return false

        // Filtro por família
        if (familiaFiltro !== 'todas' && p.familia !== familiaFiltro) return false

        // Filtro por clima
        if (climaFiltro !== 'todos' && !p.climasIdeais.includes(climaFiltro as Clima)) return false

        return true
      })
      .sort((a, b) => {
        if (ordenacao === 'nome') return a.nome.localeCompare(b.nome)
        if (ordenacao === 'intensidade') return b.intensidade - a.intensidade
        if (ordenacao === 'duracao') return b.duracaoEstimada - a.duracaoEstimada
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
  }, [perfumes, busca, familiaFiltro, climaFiltro, ordenacao])

  const handleSalvar = async (dadosBasicos: any) => {
    // 1. Fecha o popup na hora
    setModalAberto(false)

    // 2. Ativa indicador global de catalogação (oculta botões de adicionar em todas as telas)
    iniciarCatalogacao({
      nome: dadosBasicos.nome,
      marca: dadosBasicos.marca,
      emoji: dadosBasicos.emoji || '✨'
    })

    const toastId = toast.loading(`Consultando IA para ${dadosBasicos.nome}...`, {
      description: 'Identificando pirâmide olfativa e notas'
    })

    try {
      // 3. Consulta a IA via API
      const res = await fetch('/api/perfume-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: dadosBasicos.nome.trim(),
          marca: dadosBasicos.marca.trim()
        })
      })

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        const msg = errJson.error || errJson.detalhes || `Erro HTTP ${res.status}`
        throw new Error(msg)
      }

      const dadosIA = await res.json()

      const dadosFinais: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'> = {
        nome: dadosBasicos.nome.trim(),
        marca: dadosBasicos.marca.trim(),
        ano: dadosIA?.ano || undefined,
        concentracao: dadosBasicos.concentracao || 'EDP',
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
        descricao: dadosIA?.descricao || `Fragrância elegante ${dadosBasicos.nome} da casa ${dadosBasicos.marca}.`,
        notasPessoais: undefined,
        emoji: dadosBasicos.emoji || dadosIA?.emoji || '✨'
      }

      // 4. Salva no banco e atualiza a coleção
      await criarPerfume(dadosFinais)
      toast.success(`${dadosBasicos.nome} adicionado à sua coleção!`, { id: toastId })
    } catch (err: any) {
      console.error('Erro ao adicionar perfume com IA:', err)
      toast.error(`Perfume não cadastrado: ${err?.message || 'Falha na consulta da IA'}`, { id: toastId })
    } finally {
      finalizarCatalogacao()
    }
  }

  const limparFiltros = () => {
    setBusca('')
    setFamiliaFiltro('todas')
    setClimaFiltro('todos')
  }

  const temFiltroAtivo = busca || familiaFiltro !== 'todas' || climaFiltro !== 'todos'

  return (
    <div className="container mx-auto max-w-6xl px-3.5 sm:px-6 py-4 sm:py-8 space-y-6 sm:space-y-8 animate-fade-in">
      
      {/* Header da Coleção */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 sm:pb-4 border-b border-border/60">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            <Flame className="h-3.5 w-3.5" />
            <span>Guarda-Roupa Olfativo</span>
          </div>
          <h1 className="mt-1 font-serif text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
            Minha Coleção
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Gerencie suas fragrâncias, pirâmides olfativas e notas de degustação pessoal.
          </p>
        </div>

        {/* Botão de Adição com Dialog (Oculto enquanto estiver catalogando um perfume) */}
        {!isCatalogando && (
          <Dialog open={modalAberto} onOpenChange={setModalAberto}>
            <DialogTrigger asChild>
              <Button variant="goldGlow" size="default" className="w-full sm:w-auto gap-2 shrink-0 h-10 rounded-xl shadow-md font-medium text-xs sm:text-sm">
                <Plus className="h-4 w-4" />
                <span>Adicionar Frasco</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl font-serif">
                  <Sparkles className="h-5 w-5 text-gold-500" />
                  Cadastrar Perfume com IA
                </DialogTitle>
              </DialogHeader>
              <PerfumeForm
                onSalvar={handleSalvar}
                onCancelar={() => setModalAberto(false)}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Card de Progresso enquanto a IA cataloga o perfume */}
      {catalogando && (
        <div className="rounded-2xl border border-gold-500/50 bg-gold-500/10 p-4 sm:p-5 flex items-center gap-3.5 animate-pulse shadow-lg shadow-gold-500/5">
          <div className="h-12 w-12 rounded-2xl bg-gold-500/20 border border-gold-500/30 flex items-center justify-center text-2xl shrink-0">
            {catalogando.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                Catalogando com Inteligência Artificial...
              </span>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-gold-500" />
            </div>
            <h4 className="font-serif text-base sm:text-lg font-bold text-foreground truncate">
              {catalogando.nome} <span className="font-sans text-xs text-muted-foreground font-normal">({catalogando.marca})</span>
            </h4>
            <p className="text-xs text-muted-foreground truncate">
              Pesquisando pirâmide olfativa, notas e climas ideais. O frasco aparecerá em instantes!
            </p>
          </div>
        </div>
      )}

      {/* Barra de Busca e Filtros */}
      <div className="space-y-3 p-4 rounded-2xl bg-card border border-border/80 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          
          {/* Input de Busca */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar por nome, marca ou nota (ex: Bergamota, Chanel)..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-9 bg-background/50 h-10 text-xs sm:text-sm"
            />
            {busca && (
              <button
                onClick={() => setBusca('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Ordenação */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value as any)}
              className="h-10 px-3 rounded-lg border border-input bg-background/50 text-xs font-medium w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <option value="recentes">Mais recentes</option>
              <option value="nome">Ordem alfabética (A-Z)</option>
              <option value="intensidade">Maior intensidade</option>
              <option value="duracao">Maior fixação (horas)</option>
            </select>
          </div>
        </div>

        {/* Filtros por Família e Clima */}
        <div className="flex flex-col gap-2 pt-2 border-t border-border/50 text-xs">
          {/* Famílias */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-muted-foreground whitespace-nowrap font-medium">Família:</span>
            <button
              onClick={() => setFamiliaFiltro('todas')}
              className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-all border ${
                familiaFiltro === 'todas'
                  ? 'bg-gold-500 text-black font-semibold border-gold-500'
                  : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
              }`}
            >
              Todas
            </button>
            {TODAS_FAMILIAS.map(f => (
              <button
                key={f}
                onClick={() => setFamiliaFiltro(f)}
                className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-all border ${
                  familiaFiltro === f
                    ? 'bg-gold-500 text-black font-semibold border-gold-500'
                    : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
                }`}
              >
                {getFamiliaLabel(f)}
              </button>
            ))}
          </div>

          {/* Climas */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-muted-foreground whitespace-nowrap font-medium">Clima ideal:</span>
            <button
              onClick={() => setClimaFiltro('todos')}
              className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-all border ${
                climaFiltro === 'todos'
                  ? 'bg-gold-500 text-black font-semibold border-gold-500'
                  : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
              }`}
            >
              Todos
            </button>
            {TODOS_CLIMAS.map(c => (
              <button
                key={c}
                onClick={() => setClimaFiltro(c)}
                className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-all border ${
                  climaFiltro === c
                    ? 'bg-gold-500 text-black font-semibold border-gold-500'
                    : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
                }`}
              >
                {getClimaLabel(c)}
              </button>
            ))}

            {temFiltroAtivo && (
              <button
                onClick={limparFiltros}
                className="ml-auto text-xs text-gold-600 dark:text-gold-400 hover:underline whitespace-nowrap"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Grid de Perfumes com Loading State Elegante */}
      {carregando ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground animate-pulse">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-gold-500" />
            <span>Sincronizando frascos da sua coleção...</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-64 rounded-2xl border border-border/60 bg-muted/20 p-5 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-muted/60" />
                    <div className="space-y-2 flex-1">
                      <div className="h-3 w-20 bg-muted/60 rounded" />
                      <div className="h-5 w-36 bg-muted/60 rounded" />
                    </div>
                  </div>
                  <div className="h-4 w-28 bg-muted/40 rounded mt-3" />
                  <div className="h-10 w-full bg-muted/30 rounded-xl mt-3" />
                </div>
                <div className="h-8 w-full bg-muted/50 rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      ) : perfumesFiltrados.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center space-y-3 bg-muted/10">
          <p className="text-muted-foreground text-sm">
            Nenhum perfume encontrado com os filtros aplicados.
          </p>
          {temFiltroAtivo && (
            <Button variant="outline" size="sm" onClick={limparFiltros} className="text-xs rounded-xl">
              Limpar Filtros de Busca
            </Button>
          )}
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-4 text-xs text-muted-foreground">
            <span>Mostrando {perfumesFiltrados.length} de {perfumes.length} perfumes</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {perfumesFiltrados.map((perfume) => (
              <PerfumeCard
                key={perfume.id}
                perfume={perfume}
                onExcluir={excluirPerfume}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  )
}
