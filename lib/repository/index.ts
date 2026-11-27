import { Perfume } from '@/types'

export interface IPerfumeRepository {
  listar(): Promise<Perfume[]>
  buscarPorId(id: string): Promise<Perfume | undefined>
  criar(dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>): Promise<Perfume>
  atualizar(id: string, dados: Partial<Perfume>): Promise<Perfume | null>
  excluir(id: string): Promise<boolean>
}
