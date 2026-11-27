export type Concentracao = 'EDT' | 'EDP' | 'Parfum' | 'EDC' | 'Extrait' | 'Splash'

export type Clima =
  | 'quente-seco'
  | 'quente-umido'
  | 'ameno'
  | 'frio'
  | 'muito-frio'
  | 'chuvoso'
  | 'noturno'

export type Ocasiao =
  | 'casual'
  | 'trabalho'
  | 'encontro-romantico'
  | 'festa-noturna'
  | 'esporte'
  | 'formal'

export type FamiliaOlfativa =
  | 'floral'
  | 'oriental'
  | 'amadeirado'
  | 'citrico'
  | 'aromatico'
  | 'aquatico'
  | 'fougere'
  | 'gourmand'
  | 'chipre'

export interface NotasOlfativas {
  topo: string[]
  coracao: string[]
  base: string[]
}

export interface Perfume {
  id: string
  nome: string
  marca: string
  ano?: number
  concentracao: Concentracao
  familia: FamiliaOlfativa
  notas: NotasOlfativas
  climasIdeais: Clima[]
  ocasioes: Ocasiao[]
  intensidade: 1 | 2 | 3 | 4 | 5          // 1 = suave, 5 = potente
  sillage: 1 | 2 | 3 | 4 | 5              // 1 = rente à pele, 5 = rastro marcante
  duracaoEstimada: number                 // em horas
  descricao: string                       // descrição rica
  notasPessoais?: string                  // notas do usuário
  emoji: string                           // emoji decorativo do frasco
  createdAt: string                       // ISO string
  updatedAt: string                       // ISO string
}

export interface DadosClima {
  cidade: string
  pais: string
  temperatura: number                     // °C
  sensacaoTermica: number                 // °C
  umidade: number                         // %
  descricao: string                       // texto legível
  condicao: CondicaoClima
  icone: string                           // código ícone OWM
  vento: number                           // km/h
  lat: number
  lon: number
}

export type CondicaoClima =
  | 'ensolarado'
  | 'nublado'
  | 'chuvoso'
  | 'tempestade'
  | 'nevando'
  | 'neblina'
  | 'ventando'
  | 'parcialmente-nublado'

export interface RecomendacaoDia {
  perfume: Perfume
  score: number                           // 0 a 100
  motivo: string                          // texto detalhado
  destaque: string                        // frase de efeito
}
