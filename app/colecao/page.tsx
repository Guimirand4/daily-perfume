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
  X
} from 'lucide-react'
import { toast } from 'sonner'
import { FamiliaOlfativa, Clima } from '@/types'
import { getFamiliaLabel, getClimaLabel } from '@/lib/clima'

const TODAS_FAMILIAS: FamiliaOlfativa[] = [
  'amadeirado', 'citrico', 'aquatico', 'oriental', 'floral', 'aromatico', 'fougere', 'gourmand', 'chipre'
]

const TODOS_CLIMAS: Clima[] = [
  'quente-seco', 'quente-umido', 'ameno', 'frio', 'muito-frio', 'chuvoso', 'noturno'
]

export default function ColecaoPage() {
  const { perfumes, carregando, criarPerfume, excluirPerfume } = usePerfumes()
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

  const handleSalvar = async (dados: any) => {
    await criarPerfume(dados)
    setModalAberto(false)
    toast.success('Novo perfume registrado com sucesso!')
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

        {/* Botão de Adição com Dialog */}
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
      </div>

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

      {/* Grid de Perfumes */}
      {perfumesFiltrados.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center space-y-3 bg-muted/10">
          <p className="text-muted-foreground text-sm">
            Nenhum perfume encontrado com os filtros aplicados.
          </p>
          {temFiltroAtivo && (
            <Button variant="outline" size="sm" onClick={limparFiltros} className="text-xs">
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
