import './coordenador.css'
import { useState } from 'react'
import { Plus, Send, X } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { useDados } from '@/hooks/useDados'
import { criarEmenta, listarOpcoesNovaEmenta } from '@/services/ementaService'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import CabecalhoCoordenador from '@/components/coordenador/CabecalhoCoordenador'
import NavegacaoCoordenador from '@/components/coordenador/NavegacaoCoordenador'
import EstadoErroCoordenador from '@/components/coordenador/EstadoErroCoordenador'

const COORDENADOR_LOGADO_ID = 'coord-001'
const ROTA_HUB = '/coordenador'
const ROTA_LISTA = '/coordenador/ementas'
const LIMITE_OBSERVACOES = 500

function Skeleton() {
  return <main className="pagina-coordenador" role="status" aria-label="Carregando formulário">
    <div className="coord-conteudo coord-skeleton">
      <div className="coord-sk coord-sk-linha" />
      <div className="coord-sk coord-sk-titulo" />
      <div className="coord-sk coord-sk-detalhe" />
    </div>
  </main>
}

function Campo({ id, rotulo, erro, obrigatorio = true, children }) {
  return <div className="coord-form-campo">
    <label htmlFor={id}>{rotulo}{obrigatorio && <span aria-hidden="true"> *</span>}</label>
    {children(erro ? `${id}-erro` : undefined)}
    {erro && <p id={`${id}-erro`} className="coord-erro-campo" role="alert">{erro}</p>}
  </div>
}

function Selecao({ id, valor, opcoes, onChange, erroId, placeholder }) {
  return <select id={id} className="coord-form-controle" value={valor} onChange={(e) => onChange(e.target.value)} aria-invalid={erroId ? 'true' : undefined} aria-describedby={erroId}>
    <option value="">{placeholder}</option>
    {opcoes.map((o) => <option key={o} value={o}>{o}</option>)}
  </select>
}

const VAZIO = { titulo: '', disciplina: '', serie: '', periodo: '', observacoes: '' }

export default function CriarEmenta() {
  const navigate = useNavigate()
  const [parametros] = useSearchParams()
  const estado = parametros.get('estado')
  const simularFalha = parametros.get('simular') === 'erro-acao'
  const { dados: opcoes, carregando, erro, recarregar } = useDados(listarOpcoesNovaEmenta)
  const [form, setForm] = useState(VAZIO)
  const [conteudos, setConteudos] = useState([''])
  const [erros, setErros] = useState({})
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erroAcao, setErroAcao] = useState('')

  if (estado === 'carregando' || (carregando && estado !== 'erro')) return <Skeleton />
  if (estado === 'erro' || erro) return <EstadoErroCoordenador titulo="Criar Ementa Pedagógica" voltarPara={ROTA_HUB} ativo="inicio" recarregar={recarregar} />
  if (!opcoes) return null

  const alterar = (campo) => (valor) => {
    setForm((f) => ({ ...f, [campo]: valor }))
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }))
  }
  const alterarConteudo = (indice, valor) => {
    setConteudos((lista) => lista.map((c, i) => (i === indice ? valor : c)))
    if (erros.conteudos) setErros((e) => ({ ...e, conteudos: undefined }))
  }
  const removerConteudo = (indice) => setConteudos((lista) => (lista.length === 1 ? [''] : lista.filter((_, i) => i !== indice)))
  const conteudosValidos = conteudos.map((c) => c.trim()).filter(Boolean)

  function validar() {
    const novos = {}
    if (!form.titulo.trim()) novos.titulo = 'Informe o título da ementa.'
    if (!form.disciplina) novos.disciplina = 'Selecione a disciplina.'
    if (!form.serie) novos.serie = 'Selecione a série/ano.'
    if (!form.periodo) novos.periodo = 'Selecione o período.'
    if (conteudosValidos.length === 0) novos.conteudos = 'Adicione ao menos um conteúdo programático.'
    else if (new Set(conteudosValidos.map((c) => c.toLowerCase())).size !== conteudosValidos.length) novos.conteudos = 'Há conteúdos repetidos na lista.'
    setErros(novos)
    return Object.keys(novos).length === 0
  }

  function aoEnviar(evento) {
    evento.preventDefault()
    if (validar()) { setErroAcao(''); setConfirmando(true) }
  }

  async function confirmarEnvio() {
    setEnviando(true); setErroAcao('')
    try {
      await criarEmenta({
        titulo: form.titulo.trim(), disciplina: form.disciplina, serie: form.serie, periodo: form.periodo,
        conteudos: conteudosValidos, observacoes: form.observacoes.trim(), coordenadorId: COORDENADOR_LOGADO_ID,
      }, { forcarErro: simularFalha })
      toast.success('Ementa criada e enviada para validação.')
      navigate(ROTA_LISTA)
    } catch {
      setErroAcao('Não foi possível enviar a ementa. Nada foi salvo. Tente novamente.')
      toast.error('Não foi possível enviar a ementa.')
      setEnviando(false)
    }
  }

  return <main className="pagina-coordenador pagina-coordenador-acoes">
    <CabecalhoCoordenador titulo="Criar Ementa Pedagógica" voltarPara={ROTA_HUB} />
    <form id="form-ementa" className="coord-conteudo coord-corpo" onSubmit={aoEnviar} noValidate aria-label="Nova ementa pedagógica">
      <div className="coord-card-detalhe coord-form">
        <Campo id="titulo" rotulo="Título da Ementa" erro={erros.titulo}>
          {(erroId) => <input id="titulo" className="coord-form-controle" type="text" maxLength={100} value={form.titulo} onChange={(e) => alterar('titulo')(e.target.value)} placeholder="Ex.: História da Constituição" aria-invalid={erroId ? 'true' : undefined} aria-describedby={erroId} />}
        </Campo>
        <Campo id="disciplina" rotulo="Disciplina" erro={erros.disciplina}>
          {(erroId) => <Selecao id="disciplina" valor={form.disciplina} opcoes={opcoes.disciplinas} onChange={alterar('disciplina')} erroId={erroId} placeholder="Selecione a disciplina" />}
        </Campo>
        <div className="coord-form-duplo">
          <Campo id="serie" rotulo="Série/Ano" erro={erros.serie}>
            {(erroId) => <Selecao id="serie" valor={form.serie} opcoes={opcoes.series} onChange={alterar('serie')} erroId={erroId} placeholder="Selecione" />}
          </Campo>
          <Campo id="periodo" rotulo="Período" erro={erros.periodo}>
            {(erroId) => <Selecao id="periodo" valor={form.periodo} opcoes={opcoes.periodos} onChange={alterar('periodo')} erroId={erroId} placeholder="Selecione" />}
          </Campo>
        </div>

        <fieldset className="coord-form-conteudos" aria-describedby={erros.conteudos ? 'conteudos-erro' : undefined}>
          <legend>Conteúdos Programáticos <span aria-hidden="true">*</span></legend>
          <ol>
            {conteudos.map((c, i) => <li key={i}>
              <span className="coord-form-num" aria-hidden="true">{i + 1}</span>
              <input className="coord-form-controle" type="text" maxLength={120} value={c} onChange={(e) => alterarConteudo(i, e.target.value)} placeholder="Ex.: Proclamação da República" aria-label={`Conteúdo ${i + 1}`} />
              <button type="button" className="coord-form-remover" onClick={() => removerConteudo(i)} aria-label={`Remover conteúdo ${i + 1}`}><X size={18} aria-hidden="true" /></button>
            </li>)}
          </ol>
          {erros.conteudos && <p id="conteudos-erro" className="coord-erro-campo" role="alert">{erros.conteudos}</p>}
          <button type="button" className="coord-form-adicionar" onClick={() => setConteudos((l) => [...l, ''])}><Plus size={18} aria-hidden="true" /> Adicionar conteúdo</button>
        </fieldset>

        <Campo id="observacoes" rotulo="Observações" obrigatorio={false}>
          {() => <>
            <textarea id="observacoes" className="coord-form-controle" rows={4} maxLength={LIMITE_OBSERVACOES} value={form.observacoes} onChange={(e) => alterar('observacoes')(e.target.value)} placeholder="Orientações adicionais para a validação (opcional)" />
            <p className="coord-form-contador">{form.observacoes.length}/{LIMITE_OBSERVACOES}</p>
          </>}
        </Campo>
      </div>
    </form>

    <div className="coord-acoes"><div className="coord-conteudo coord-acoes-linha">
      <button type="button" className="coord-botao coord-botao-contorno" onClick={() => navigate(ROTA_HUB)}>Cancelar</button>
      <button type="submit" form="form-ementa" className="coord-botao coord-botao-primario"><Send size={18} aria-hidden="true" /> Enviar Ementa</button>
    </div></div>
    <NavegacaoCoordenador ativo="inicio" />

    <Dialog open={confirmando} onOpenChange={(aberto) => { if (!aberto && !enviando) setConfirmando(false) }}>
      <DialogContent className="dialogo-coordenador" showCloseButton={false}>
        <DialogHeader><DialogTitle>Enviar ementa para validação?</DialogTitle><DialogDescription>A ementa “{form.titulo.trim()}” ({form.disciplina} • {form.serie}) será enviada com status Pendente.</DialogDescription></DialogHeader>
        {erroAcao && <p className="coord-erro-acao" role="alert">{erroAcao}</p>}
        <div className="dialogo-acoes">
          <button type="button" className="coord-botao coord-botao-contorno" onClick={() => setConfirmando(false)} disabled={enviando}>Revisar</button>
          <button type="button" className="coord-botao coord-botao-primario" onClick={confirmarEnvio} disabled={enviando}>{enviando ? 'Enviando...' : 'Confirmar envio'}</button>
        </div>
      </DialogContent>
    </Dialog>
  </main>
}
