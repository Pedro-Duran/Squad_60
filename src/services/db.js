// Fonte única dos dados mockados.
//
// Os arquivos de src/mocks/*.json são a "semente". Na primeira execução eles são
// copiados para o localStorage (um item JSON por coleção, com o prefixo
// "squad60:dados:") e, daí em diante, todas as telas leem e gravam ali.
//
// Para voltar aos dados originais, abra qualquer endereço com ?restaurar=1
// (ex.: http://localhost:5173/login?restaurar=1).
//
// Ao mudar a estrutura de algum JSON, aumente VERSAO: o navegador recarrega a
// semente automaticamente.
import alunos from "@/mocks/alunos.json"
import aulas from "@/mocks/aulas.json"
import conteudos from "@/mocks/conteudos.json"
import coordenadores from "@/mocks/coordenadores.json"
import disciplinas from "@/mocks/disciplinas.json"
import disciplinasGradePadrao from "@/mocks/disciplinasGradePadrao.json"
import ementas from "@/mocks/ementas.json"
import gestores from "@/mocks/gestores.json"
import gradesCurriculares from "@/mocks/gradesCurriculares.json"
import gradesIntegrais from "@/mocks/gradesIntegrais.json"
import historico from "@/mocks/historico.json"
import professores from "@/mocks/professores.json"
import reposicoes from "@/mocks/reposicoes.json"
import salas from "@/mocks/salas.json"
import turmas from "@/mocks/turmas.json"
import usuarios from "@/mocks/usuarios.json"

const VERSAO = "1"
const PREFIXO = "squad60:dados:"
const CHAVE_VERSAO = `${PREFIXO}versao`

const SEMENTES = {
  alunos,
  aulas,
  conteudos,
  coordenadores,
  disciplinas,
  disciplinasGradePadrao,
  ementas,
  gestores,
  gradesCurriculares,
  gradesIntegrais,
  historico,
  professores,
  reposicoes,
  salas,
  turmas,
  usuarios,
}

// Chaves usadas por versões anteriores do projeto, apagadas na restauração.
const CHAVES_ANTIGAS = [
  "squad60:reposicoes",
  "squad60:conteudos-programaticos",
  "ementasDecisoes",
]

// Reserva em memória para quando o navegador bloqueia o armazenamento.
const memoria = new Map()

function armazenamento() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

function lerTexto(chave) {
  try {
    return armazenamento()?.getItem(chave) ?? memoria.get(chave) ?? null
  } catch {
    return memoria.get(chave) ?? null
  }
}

// Devolve true se foi possível persistir no navegador.
function gravarTexto(chave, texto) {
  memoria.set(chave, texto)
  try {
    const local = armazenamento()
    if (!local) return false
    local.setItem(chave, texto)
    return true
  } catch {
    return false
  }
}

function validarColecao(colecao) {
  if (!Object.hasOwn(SEMENTES, colecao)) {
    throw new Error(`Coleção de dados desconhecida: ${colecao}`)
  }
}

export function gravar(colecao, valor) {
  validarColecao(colecao)
  return gravarTexto(PREFIXO + colecao, JSON.stringify(valor))
}

// Sempre devolve uma cópia nova: alterar o retorno não muda o que está salvo.
export function ler(colecao) {
  validarColecao(colecao)
  const texto = lerTexto(PREFIXO + colecao)
  if (texto !== null) {
    try {
      return JSON.parse(texto)
    } catch {
      // conteúdo corrompido: volta para a semente
    }
  }
  gravar(colecao, SEMENTES[colecao])
  return structuredClone(SEMENTES[colecao])
}

export function restaurarDados() {
  const local = armazenamento()
  try {
    CHAVES_ANTIGAS.forEach((chave) => local?.removeItem(chave))
    Object.keys(local ?? {})
      .filter((chave) => chave.startsWith("squad60:grade:"))
      .forEach((chave) => local.removeItem(chave))
  } catch {
    // armazenamento indisponível: nada a limpar
  }
  Object.entries(SEMENTES).forEach(([colecao, valor]) => gravar(colecao, valor))
  gravarTexto(CHAVE_VERSAO, VERSAO)
}

export function inicializarDados() {
  const url = globalThis.location ? new URL(globalThis.location.href) : null
  const pediuRestaurar = url?.searchParams.has("restaurar") ?? false

  if (pediuRestaurar || lerTexto(CHAVE_VERSAO) !== VERSAO) {
    restaurarDados()
  } else {
    Object.keys(SEMENTES).forEach((colecao) => ler(colecao))
  }

  // Tira o parâmetro da barra de endereço para o F5 não restaurar de novo.
  if (pediuRestaurar) {
    url.searchParams.delete("restaurar")
    globalThis.history.replaceState(null, "", url)
  }
}
