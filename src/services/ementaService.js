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
