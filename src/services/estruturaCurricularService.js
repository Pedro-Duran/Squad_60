import { gravar, ler } from "@/services/db"
import { simularRequisicao } from "@/services/mockUtils"

export const REGIMES = ["integral", "padrao"]

const diasSemana = [
  { id: "seg", label: "Seg" },
  { id: "ter", label: "Ter" },
  { id: "qua", label: "Qua" },
  { id: "qui", label: "Qui" },
  { id: "sex", label: "Sex" },
]

const cargaEsperadaMin = 9 * 60
const INTERVALO_PADRAO = { label: "Almoço", inicio: "12:00", fim: "13:00" }

function criarGradeVazia() {
  return Object.fromEntries(
    diasSemana.map((dia) => [dia.id, { atividades: [], intervalo: { ...INTERVALO_PADRAO } }]),
  )
}

export function listarDisciplinas() {
  return simularRequisicao(() => ler("disciplinas"), 600)
}

export function atualizarStatusDisciplina(id, ativa) {
  return simularRequisicao(() => {
    const disciplinas = ler("disciplinas").map((d) => (d.id === id ? { ...d, ativa } : d))
    gravar("disciplinas", disciplinas)
    return disciplinas.find((d) => d.id === id)
  }, 500)
}

export function obterOpcoesGrade() {
  return simularRequisicao(() => ({
    turmas: ler("turmas"),
    diasSemana: structuredClone(diasSemana),
    disciplinas: ler("disciplinas").filter((d) => d.ativa),
    professores: ler("professores").map((p) => p.nome).sort((a, b) => a.localeCompare(b, "pt-BR")),
    salas: ler("salas"),
    cargaEsperadaMin,
  }), 400)
}

// Muda o regime de uma turma (integral <-> padrão).
// A grade integral já salva é mantida ao virar padrão, para ser reaproveitada
// se a turma voltar a ser integral. Turma que nunca foi integral começa vazia.
export function alterarRegimeTurma({ turmaId, regime }) {
  return simularRequisicao(() => {
    if (!REGIMES.includes(regime)) throw new Error("Regime inválido.")
    const turmas = ler("turmas")
    const turma = turmas.find((item) => item.id === turmaId)
    if (!turma) throw new Error("Turma não encontrada.")

    turma.regime = regime
    gravar("turmas", turmas)

    const grades = ler("gradesIntegrais")
    if (regime === "integral" && !grades[turmaId]) {
      grades[turmaId] = criarGradeVazia()
      gravar("gradesIntegrais", grades)
    }
    return turma
  }, 500)
}

export function obterGradeIntegral({ turmaId, dia }) {
  return simularRequisicao(() => {
    const diaGrade = ler("gradesIntegrais")[turmaId]?.[dia]
    if (!diaGrade) {
      throw new Error("Grade não encontrada.")
    }
    return { turmaId, dia, ...diaGrade, cargaEsperadaMin }
  }, 700)
}

export function salvarGradeIntegral({ turmaId, dia, atividades, intervalo }) {
  return simularRequisicao(() => {
    const grades = ler("gradesIntegrais")
    grades[turmaId] ??= criarGradeVazia()
    grades[turmaId][dia] = { atividades, intervalo: intervalo || { ...INTERVALO_PADRAO } }
    gravar("gradesIntegrais", grades)
    return { turmaId, dia, ...grades[turmaId][dia], cargaEsperadaMin }
  }, 600)
}

export function removerAtividade({ turmaId, dia, atividadeId }) {
  return simularRequisicao(() => {
    const grades = ler("gradesIntegrais")
    const diaGrade = grades[turmaId]?.[dia]
    if (!diaGrade) throw new Error("Grade não encontrada.")
    diaGrade.atividades = diaGrade.atividades.filter((a) => a.id !== atividadeId)
    gravar("gradesIntegrais", grades)
    return diaGrade
  }, 400)
}
