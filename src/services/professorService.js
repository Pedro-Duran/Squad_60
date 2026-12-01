import { ler } from "@/services/db"
import { simularRequisicao } from "@/services/mockUtils"

export function buscarProfessor(id) {
  return simularRequisicao(() => {
    const professor = ler("professores").find((item) => item.id === id)

    if (!professor) {
      throw new Error("Professor não encontrado")
    }

    return professor
  })
}
