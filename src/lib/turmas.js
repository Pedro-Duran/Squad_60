import { ler } from "@/services/db"

// Nome do token CSS da cor da turma: "turma-1" | "turma-2" | "turma-3".
// A ordem é alfabética entre as turmas do mesmo professor, para a mesma turma
// ter sempre a mesma cor em Aulas de Hoje e em Aulas da Semana.
export function tokenCorTurma(turma) {
  const aulas = ler("aulas")
  const professorId = aulas.find((aula) => aula.turma === turma)?.professorId
  const doProfessor = [
    ...new Set(
      aulas.filter((aula) => aula.professorId === professorId).map((aula) => aula.turma),
    ),
  ].sort((a, b) => a.localeCompare(b, "pt-BR"))

  return `turma-${(Math.max(0, doProfessor.indexOf(turma)) % 3) + 1}`
}
