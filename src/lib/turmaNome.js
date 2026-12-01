// Nome completo de uma turma a partir dos dados do aluno:
// "7º Ano A" (Fundamental) ou "1º Ano EM A" (Médio).
export function nomeTurmaDoAluno({ serie, turma, modalidade }) {
  if (!serie || !turma) return ""
  const etapa = modalidade?.includes("Médio") ? " EM" : ""
  return `${serie}${etapa} ${turma}`
}
