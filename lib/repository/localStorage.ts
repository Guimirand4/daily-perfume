import { Perfume } from '@/types'
import { IPerfumeRepository } from './index'

const STORAGE_KEY = 'daily-perfume:colecao:v1'

const PERFUMES_INICIAIS: Perfume[] = [
  {
    id: 'demo-1',
    nome: 'Bleu de Chanel',
    marca: 'Chanel',
    ano: 2014,
    concentracao: 'EDP',
    familia: 'amadeirado',
    notas: {
      topo: ['Grapefruit', 'Limão Siciliano', 'Hortelã', 'Pimenta Rosa'],
      coracao: ['Gengibre', 'Noz-moscada', 'Jasmim', 'Iso E Super'],
      base: ['Incenso', 'Vetiver', 'Cedro', 'Sândalo', 'Patchouli', 'Ládano']
    },
    climasIdeais: ['ameno', 'noturno', 'quente-seco'],
    ocasioes: ['trabalho', 'encontro-romantico', 'casual', 'formal'],
    intensidade: 4,
    sillage: 4,
    duracaoEstimada: 9,
    descricao: 'Um manifesto de liberdade masculina com assinatura aromática amadeirada nobre e magnética.',
    notasPessoais: 'Fragrância curinga para qualquer compromisso elegante.',
    emoji: '💎',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'demo-2',
    nome: 'Acqua di Giò Parfum',
    marca: 'Giorgio Armani',
    ano: 2023,
    concentracao: 'Parfum',
    familia: 'aquatico',
    notas: {
      topo: ['Notas Marinhas', 'Bergamota'],
      coracao: ['Alecrim', 'Salvia Esclareia', 'Gerânio'],
      base: ['Incenso', 'Patchouli']
    },
    climasIdeais: ['quente-seco', 'quente-umido', 'ameno'],
    ocasioes: ['casual', 'trabalho', 'esporte'],
    intensidade: 3,
    sillage: 3,
    duracaoEstimada: 8,
    descricao: 'A essência oceânica intensificada por facetas de incenso esfumaçado e frescor revigorante.',
    notasPessoais: 'Perfeito para dias ensolarados e praia.',
    emoji: '🌊',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'demo-3',
    nome: 'Dior Homme Intense',
    marca: 'Dior',
    ano: 2011,
    concentracao: 'EDP',
    familia: 'oriental',
    notas: {
      topo: ['Lavanda'],
      coracao: ['Íris Toscana', 'Ambreta', 'Pera'],
      base: ['Cedro da Virgínia', 'Vetiver']
    },
    climasIdeais: ['frio', 'muito-frio', 'noturno'],
    ocasioes: ['encontro-romantico', 'festa-noturna', 'formal'],
    intensidade: 5,
    sillage: 4,
    duracaoEstimada: 10,
    descricao: 'Uma obra-prima atalcada com a nobreza da íris e a sedução do acorde amadeirado quente.',
    notasPessoais: 'O melhor para noites frias e ocasiões especiais.',
    emoji: '✨',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

function getStorage(): Perfume[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(PERFUMES_INICIAIS))
      return PERFUMES_INICIAIS
    }
    return JSON.parse(raw)
  } catch (err) {
    console.error('Erro ao ler perfumes do localStorage:', err)
    return []
  }
}

function setStorage(items: Perfume[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch (err) {
    console.error('Erro ao salvar perfumes no localStorage:', err)
  }
}

export const LocalStoragePerfumeRepository: IPerfumeRepository = {
  async listar(): Promise<Perfume[]> {
    return getStorage()
  },

  async buscarPorId(id: string): Promise<Perfume | undefined> {
    return getStorage().find(p => p.id === id)
  },

  async criar(dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>): Promise<Perfume> {
    const lista = getStorage()
    const now = new Date().toISOString()
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `perfume-${Date.now()}`
    const novo: Perfume = {
      ...dados,
      id,
      createdAt: now,
      updatedAt: now
    }
    lista.unshift(novo)
    setStorage(lista)
    return novo
  },

  async atualizar(id: string, dados: Partial<Perfume>): Promise<Perfume | null> {
    const lista = getStorage()
    const idx = lista.findIndex(p => p.id === id)
    if (idx === -1) return null

    lista[idx] = {
      ...lista[idx],
      ...dados,
      updatedAt: new Date().toISOString()
    }
    setStorage(lista)
    return lista[idx]
  },

  async excluir(id: string): Promise<boolean> {
    const lista = getStorage()
    const filtrado = lista.filter(p => p.id !== id)
    if (filtrado.length === lista.length) return false
    setStorage(filtrado)
    return true
  }
}
