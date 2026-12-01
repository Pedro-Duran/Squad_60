import { gravar, ler } from '@/services/db'
import { simularRequisicao } from '@/services/mockUtils'
import { somarDias } from '@/lib/datas'
import { nomeTurmaDoAluno } from '@/lib/turmaNome'

function encontrarAula(aulas, aulaId) {
  const aula = aulas.find((item) => item.id === aulaId)
  if (!aula) throw new Error('Aula não encontrada.')
  return aula
}

// Primeira aula do professor: usada quando a tela é aberta direto pelo menu.
export function primeiraAulaDoProfessor(professorId) {
  const aulas = ler('aulas')
  return (aulas.find((aula) => aula.professorId === professorId) ?? aulas[0])?.id
}

export function buscarAula(aulaId) {
  return simularRequisicao(() => encontrarAula(ler('aulas'), aulaId))
}

// Alunos da chamada: os matriculados na turma (cadastro único de alunos) mais
// os que o professor acrescentou nesta aula.
export function buscarChamada(aulaId) {
  return simularRequisicao(() => {
    const aula = encontrarAula(ler('aulas'), aulaId)
    const presencas = new Map(
      aula.presencas.map(({ alunoId, presente }) => [alunoId, presente]),
    )
    const matriculados = ler('alunos').filter(
      (aluno) => nomeTurmaDoAluno(aluno) === aula.turma,
    )
    const alunos = [...matriculados, ...(aula.alunosExtras ?? [])].map((aluno) => ({
      ...aluno,
      turma: aula.turma,
      presente: presencas.get(aluno.id) ?? true,
    }))

    return { aula, alunos }
  })
}

// ?estado=erro-envio força o erro só no envio (sem derrubar o carregamento).
// Valida como o back-end validaria: lista vazia ou aluno sem nome não passam.
export function salvarPresencas(aulaId, presencas, observacao = '') {
  return simularRequisicao(
    () => {
      const aulas = ler('aulas')
      const aula = encontrarAula(aulas, aulaId)
      if (presencas.length === 0) {
        throw new Error('A lista de presença está vazia.')
      }
      if (presencas.some((presenca) => !presenca.nome?.trim())) {
        throw new Error('Há aluno sem nome na lista.')
      }

      const idsDaTurma = new Set(
        ler('alunos')
          .filter((aluno) => nomeTurmaDoAluno(aluno) === aula.turma)
          .map((aluno) => aluno.id),
      )
      aula.alunosExtras = presencas
        .filter((presenca) => !idsDaTurma.has(presenca.alunoId))
        .map(({ alunoId, nome }) => ({ id: alunoId, nome, aulasDadas: 0, presencas: 0 }))
      aula.presencas = presencas.map(({ alunoId, presente }) => ({ alunoId, presente }))
      aula.observacao = observacao.trim()
      aula.status = 'concluida'
      gravar('aulas', aulas)

      return { aulaId, presencas, observacao: aula.observacao, salvoEm: new Date().toISOString() }
    },
    { erroEm: 'erro-envio', mensagemErro: 'Não foi possível enviar a presença.' },
  )
}

export function salvarDiario(aulaId, { data, horario, topicos, tarefas }) {
  return simularRequisicao(
    () => {
      const aulas = ler('aulas')
      const aula = encontrarAula(aulas, aulaId)
      if (!data || !horario) throw new Error('Informe a data e o horário da aula.')
      const preenchidos = (lista) => lista.map((item) => item.trim()).filter(Boolean)
      Object.assign(aula, { data, horario, topicos: preenchidos(topicos), tarefas: preenchidos(tarefas) })
      gravar('aulas', aulas)
      return aula
    },
    { erroEm: 'erro-envio', mensagemErro: 'Não foi possível enviar o diário.' },
  )
}

// Aulas de um professor num dia, em ordem de horário.
export function listarAulasDoDia(professorId, data) {
  return simularRequisicao(() =>
    ler('aulas')
      .filter((aula) => aula.professorId === professorId && aula.data === data)
      .sort((a, b) => a.horario.localeCompare(b.horario)),
  )
}

// Aulas de segunda a sábado da semana que começa em "segunda" (AAAA-MM-DD).
export function listarAulasDaSemana(professorId, segunda) {
  const sabado = somarDias(segunda, 5)
  return simularRequisicao(() =>
    ler('aulas').filter(
      (aula) =>
        aula.professorId === professorId &&
        aula.data >= segunda &&
        aula.data <= sabado,
    ),
  )
}
