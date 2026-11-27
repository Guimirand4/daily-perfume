import { Perfume } from '@/types'
import { IPerfumeRepository } from './index'
import { createClient } from '@/lib/supabase/client'
import { LocalStoragePerfumeRepository } from './localStorage'

function dbParaPerfume(row: any): Perfume {
  return {
    id: row.id,
    nome: row.nome,
    marca: row.marca,
    ano: row.ano ?? undefined,
    concentracao: row.concentracao,
    familia: row.familia,
    notas: {
      topo: row.notas_topo ?? [],
      coracao: row.notas_coracao ?? [],
      base: row.notas_base ?? [],
    },
    climasIdeais: row.climas_ideais ?? [],
    ocasioes: row.ocasioes ?? [],
    intensidade: row.intensidade,
    sillage: row.sillage,
    duracaoEstimada: row.duracao_estimada,
    descricao: row.descricao,
    notasPessoais: row.notas_pessoais ?? undefined,
    emoji: row.emoji || '✨',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function perfumeParaDb(dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>, userId: string) {
  return {
    user_id: userId,
    nome: dados.nome,
    marca: dados.marca,
    ano: dados.ano ?? null,
    concentracao: dados.concentracao,
    familia: dados.familia,
    notas_topo: dados.notas.topo,
    notas_coracao: dados.notas.coracao,
    notas_base: dados.notas.base,
    climas_ideais: dados.climasIdeais,
    ocasioes: dados.ocasioes,
    intensidade: dados.intensidade,
    sillage: dados.sillage,
    duracao_estimada: dados.duracaoEstimada,
    descricao: dados.descricao,
    notas_pessoais: dados.notasPessoais ?? null,
    emoji: dados.emoji || '✨',
  }
}

export function createSupabasePerfumeRepository(): IPerfumeRepository {
  const supabase = createClient()

  return {
    async listar(): Promise<Perfume[]> {
      const { data: { user } } = await supabase.auth.getUser()

      // Se o usuário não estiver logado, usa a coleção local de demonstração/offline
      if (!user) {
        return LocalStoragePerfumeRepository.listar()
      }

      const { data, error } = await supabase
        .from('perfumes')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.warn('Erro ao listar do Supabase, usando local:', error.message)
        return LocalStoragePerfumeRepository.listar()
      }

      // Se o usuário acabou de criar a conta e não tem nenhum perfume no banco, 
      // sincronizamos os perfumes locais para a nuvem dele
      if (!data || data.length === 0) {
        const locais = await LocalStoragePerfumeRepository.listar()
        if (locais.length > 0) {
          try {
            const batch = locais.map(p => perfumeParaDb(p, user.id))
            const { data: inserted } = await supabase
              .from('perfumes')
              .insert(batch)
              .select()

            if (inserted && inserted.length > 0) {
              return inserted.map(dbParaPerfume)
            }
          } catch (syncErr) {
            console.warn('Falha na sincronização inicial:', syncErr)
          }
        }
        return []
      }

      return data.map(dbParaPerfume)
    },

    async buscarPorId(id: string): Promise<Perfume | undefined> {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return LocalStoragePerfumeRepository.buscarPorId(id)
      }

      const { data, error } = await supabase
        .from('perfumes')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (error || !data) {
        return LocalStoragePerfumeRepository.buscarPorId(id)
      }

      return dbParaPerfume(data)
    },

    async criar(dados: Omit<Perfume, 'id' | 'createdAt' | 'updatedAt'>): Promise<Perfume> {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        return LocalStoragePerfumeRepository.criar(dados)
      }

      const { data, error } = await supabase
        .from('perfumes')
        .insert(perfumeParaDb(dados, user.id))
        .select()
        .single()

      if (error || !data) {
        console.warn('Erro ao inserir no Supabase, salvando local:', error?.message)
        return LocalStoragePerfumeRepository.criar(dados)
      }

      return dbParaPerfume(data)
    },

    async atualizar(id: string, dados: Partial<Perfume>): Promise<Perfume | null> {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        return LocalStoragePerfumeRepository.atualizar(id, dados)
      }

      const updateData: any = {}
      if (dados.nome !== undefined) updateData.nome = dados.nome
      if (dados.marca !== undefined) updateData.marca = dados.marca
      if (dados.ano !== undefined) updateData.ano = dados.ano
      if (dados.concentracao !== undefined) updateData.concentracao = dados.concentracao
      if (dados.familia !== undefined) updateData.familia = dados.familia
      if (dados.notas) {
        updateData.notas_topo = dados.notas.topo
        updateData.notas_coracao = dados.notas.coracao
        updateData.notas_base = dados.notas.base
      }
      if (dados.climasIdeais !== undefined) updateData.climas_ideais = dados.climasIdeais
      if (dados.ocasioes !== undefined) updateData.ocasioes = dados.ocasioes
      if (dados.intensidade !== undefined) updateData.intensidade = dados.intensidade
      if (dados.sillage !== undefined) updateData.sillage = dados.sillage
      if (dados.duracaoEstimada !== undefined) updateData.duracao_estimada = dados.duracaoEstimada
      if (dados.descricao !== undefined) updateData.descricao = dados.descricao
      if (dados.notasPessoais !== undefined) updateData.notas_pessoais = dados.notasPessoais
      if (dados.emoji !== undefined) updateData.emoji = dados.emoji

      const { data, error } = await supabase
        .from('perfumes')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()

      if (error || !data) {
        console.warn('Erro ao atualizar no Supabase, atualizando local:', error?.message)
        return LocalStoragePerfumeRepository.atualizar(id, dados)
      }

      return dbParaPerfume(data)
    },

    async excluir(id: string): Promise<boolean> {
      const { data: { user } } = await supabase.auth.getUser()

      // Exclui local também
      await LocalStoragePerfumeRepository.excluir(id)

      if (!user) {
        return true
      }

      const { error } = await supabase
        .from('perfumes')
        .delete()
        .eq('id', id)

      return !error
    },
  }
}
