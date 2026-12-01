import './coordenador.css'
import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { useDados } from '@/hooks/useDados'
import { listarEmentasCriadas } from '@/services/ementaService'
import { filtrarEmentas } from '@/lib/ementas'
import { formatarDataCurta } from '@/lib/datas'
import CabecalhoCoordenador from '@/components/coordenador/CabecalhoCoordenador'
import NavegacaoCoordenador from '@/components/coordenador/NavegacaoCoordenador'
import StatusEmenta from '@/components/coordenador/StatusEmenta'
import EstadoErroCoordenador from '@/components/coordenador/EstadoErroCoordenador'

const TITULO = 'Ementas Criadas'
const FILTROS = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'pendente', rotulo: 'Pendentes' },
  { id: 'deferida', rotulo: 'Deferidas' },
  { id: 'indeferida', rotulo: 'Indeferidas' },
]

function Skeleton() {
  return <main className="pagina-coordenador" role="status" aria-label="Carregando ementas criadas">
    <div className="coord-conteudo coord-skeleton">
      <div className="coord-sk coord-sk-titulo" />
      <div className="coord-sk coord-sk-busca" />
      {[0, 1, 2].map((i) => <div key={i} className="coord-sk coord-sk-card" />)}
    </div>
  </main>
}

function CartaoEmenta({ ementa }) {
  const [aberto, setAberto] = useState(false)
  const idDetalhes = `detalhes-${ementa.id}`
  return <li className="coord-card-ementa">
    <div className="coord-card-topo">
      <div><h2>{ementa.titulo}</h2><p className="coord-card-serie">{ementa.disciplina} • {ementa.serie}</p></div>
    </div>
    <p className="coord-card-meta">{ementa.periodo}<br />Criada por: {ementa.coordenador}<br />Enviada em: {formatarDataCurta(ementa.dataEnvio)}</p>
    <div className="coord-card-rodape">
      <StatusEmenta status={ementa.status} />
      <button type="button" className="coord-detalhes-botao" aria-expanded={aberto} aria-controls={idDetalhes} onClick={() => setAberto((v) => !v)}>
        {aberto ? 'Ocultar detalhes' : 'Ver detalhes'}
        {aberto ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}
      </button>
    </div>
    {aberto && <div className="coord-detalhes" id={idDetalhes}>
      <h3>Conteúdos programáticos</h3>
      <ul>{ementa.conteudos.map((conteudo) => <li key={conteudo}>{conteudo}</li>)}</ul>
      <h3>Observações</h3>
      <p>{ementa.observacoes || '—'}</p>
      {ementa.justificativa && <>
        <h3>Justificativa da recusa</h3>
        <p className="coord-justificativa">{ementa.justificativa}</p>
      </>}
    </div>}
  </li>
}

export default function EmentasCriadas() {
  const [parametros] = useSearchParams()
  const estado = parametros.get('estado')
  const { dados, carregando, erro, recarregar } = useDados(listarEmentasCriadas)
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('todas')
  const filtradas = useMemo(
    () => filtrarEmentas(dados ?? [], busca).filter((e) => filtro === 'todas' || e.status === filtro),
    [dados, busca, filtro],
  )

  if (estado === 'carregando' || (carregando && estado !== 'erro')) return <Skeleton />
  if (estado === 'erro' || erro) return <EstadoErroCoordenador titulo={TITULO} voltarPara="/coordenador" mensagem="Não foi possível carregar as ementas criadas." recarregar={recarregar} />
  if (!dados) return null

  return <main className="pagina-coordenador">
    <CabecalhoCoordenador titulo={TITULO} voltarPara="/coordenador">
      <div className="coord-busca">
        <Search size={20} aria-hidden="true" />
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por ementa, disciplina ou coordenador..." aria-label="Buscar por ementa, disciplina ou coordenador" />
      </div>
    </CabecalhoCoordenador>
    <section className="coord-conteudo coord-corpo" aria-label="Lista de ementas criadas">
      <div className="coord-filtros" role="group" aria-label="Filtrar por status">
        {FILTROS.map(({ id, rotulo }) => (
          <button key={id} type="button" className={`coord-filtro${filtro === id ? ' ativo' : ''}`} aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{rotulo}</button>
        ))}
      </div>
      {filtradas.length === 0
        ? <p className="coord-vazio" role="status">Nenhuma ementa encontrada.</p>
        : <ul className="coord-lista">{filtradas.map((e) => <CartaoEmenta key={e.id} ementa={e} />)}</ul>}
    </section>
    <NavegacaoCoordenador />
  </main>
}
