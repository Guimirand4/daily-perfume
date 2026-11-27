import { Perfume } from '@/types'

export interface IPerfumeRepository {
  listar(): Perfume[]
  buscarPorId(id: string): Perfume | undefined
  criar(dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>): Perfume
  atualizar(id: string, dados: Partial<Perfume>): Perfume | null
  excluir(id: string): boolean
}
