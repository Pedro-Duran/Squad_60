import { gravar, ler } from '@/services/db'
import { simularRequisicao } from '@/services/mockUtils'
import { ordenarPorEnvioDesc } from '@/lib/ementas'

const todasAsEmentas = () => ler('ementas')

export function buscarCoordenadorLogado(coordenadorId) {
  return simularRequisicao(() => {
    const coordenador = ler('coordenadores').find((c) => c.id === coordenadorId)
    if (!coordenador) throw new Error('Usuário não encontrado')
    return coordenador
  })
}

// Histórico de todas as propostas, da mais recente para a mais antiga.
export const listarEmentasCriadas = () => listarEmentasParaValidacao()

export function listarEmentasParaValidacao() {
  return simularRequisicao(() => ordenarPorEnvioDesc(todasAsEmentas()))
}

export function buscarEmenta(id) {
  return simularRequisicao(() => {
    const ementa = todasAsEmentas().find((e) => e.id === id)
    if (!ementa) throw new Error('Ementa não encontrada')
    return ementa
  })
}

function decidir(id, status, extra, { forcarErro = false } = {}) {
  return simularRequisicao(() => {
    if (forcarErro) throw new Error('Falha simulada ao salvar a decisão')
    const ementa = todasAsEmentas().find((e) => e.id === id)
    if (!ementa) throw new Error('Ementa não encontrada')
    if (ementa.status !== 'pendente') throw new Error('Somente ementas pendentes podem ser analisadas')
    gravar('ementas', todasAsEmentas().map((e) => (e.id === id ? { ...e, status, ...extra } : e)))
    return { ...ementa, status, ...extra }
  })
}

export const validarEmenta = (id, opcoes) => decidir(id, 'deferida', {}, opcoes)
export const recusarEmenta = (id, justificativa, opcoes) => decidir(id, 'indeferida', { justificativa }, opcoes)

export const SERIES_EMENTA = ['6º Ano', '7º Ano', '8º Ano', '9º Ano', '1º Ano EM', '2º Ano EM', '3º Ano EM']
export const PERIODOS_EMENTA = ['1º Bimestre 2026', '2º Bimestre 2026', '3º Bimestre 2026', '4º Bimestre 2026']

// Opções dos campos de seleção do formulário de nova ementa.
export function listarOpcoesNovaEmenta() {
  return simularRequisicao(() => ({
    disciplinas: [...new Set(ler('disciplinas').filter((d) => d.ativa).map((d) => d.nome))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    series: SERIES_EMENTA,
    periodos: PERIODOS_EMENTA,
  }))
}

// Cria uma ementa já enviada para validação (status "pendente").
export function criarEmenta({ titulo, disciplina, serie, periodo, conteudos, observacoes, coordenadorId }, { forcarErro = false } = {}) {
  return simularRequisicao(() => {
    if (forcarErro) throw new Error('Falha simulada ao enviar a ementa')
    const coordenador = ler('coordenadores').find((c) => c.id === coordenadorId)
    if (!coordenador) throw new Error('Usuário não encontrado')
    const ementas = todasAsEmentas()
    const maior = ementas.reduce((n, e) => Math.max(n, Number(e.id.replace(/\D/g, '')) || 0), 0)
    const hoje = new Date()
    const dataEnvio = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`
    const nova = {
      id: `ement-${String(maior + 1).padStart(3, '0')}`,
      titulo, disciplina, serie, periodo,
      coordenador: coordenador.nome,
      dataEnvio,
      status: 'pendente',
      conteudos,
      observacoes,
    }
    gravar('ementas', [...ementas, nova])
    return nova
  }, 800)
}
