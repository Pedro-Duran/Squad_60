import { gravar, ler } from "@/services/db"
import { normalizarTexto, somenteDigitos } from "@/lib/texto"
import { registrarAlteracoesAluno } from "@/services/historicoService"
import { simularRequisicao } from "@/services/mockUtils"

export function pesquisarAlunos(termo) {
  return simularRequisicao(() => {
    const busca = normalizarTexto(termo)
    const buscaNumerica = /^\d[\d\s()./-]*$/.test(termo.trim())
    const digitos = buscaNumerica ? somenteDigitos(termo) : ""
    if (!busca && !digitos) return []

    return ler("alunos")
      .filter((aluno) => {
        const nomeCorresponde = busca && normalizarTexto(aluno.nome).includes(busca)
        const identificadorCorresponde =
          digitos &&
          (aluno.matricula.includes(digitos) || somenteDigitos(aluno.cpf).includes(digitos))

        return nomeCorresponde || identificadorCorresponde
      })
      .sort((alunoA, alunoB) => alunoA.nome.localeCompare(alunoB.nome))
  })
}

export function buscarAlunoPorId(id) {
  return simularRequisicao(() => {
    const aluno = ler("alunos").find((item) => item.id === id)
    if (!aluno) throw new Error("Aluno não encontrado")
    return aluno
  })
}

export function atualizarAluno(id, dados) {
  return simularRequisicao(() => {
    const alunos = ler("alunos")
    const aluno = alunos.find((item) => item.id === id)
    if (!aluno) throw new Error("Aluno não encontrado")

    const dadosAtualizados = {
      nome: dados.nome,
      dataNascimento: dados.dataNascimento,
      serie: dados.serie,
      turma: dados.turma,
      turno: dados.turno,
      modalidade: dados.modalidade,
      situacao: dados.situacao,
    }

    registrarAlteracoesAluno(aluno, dadosAtualizados)
    Object.assign(aluno, dadosAtualizados)
    gravar("alunos", alunos)

    return aluno
  })
}
