import { Link, Outlet, useLocation, useNavigate } from "react-router"
import { ArrowLeft, Home } from "lucide-react"

import "@/pages/professor/professor.css"

// Layout das telas internas do professor (header + tab bar + rodapé).
// O /professor (menu) tem o próprio layout, da tarefa #141.

// Título do header por rota.
const TITULOS = {
  "/professor/aulas-hoje": "Aulas de hoje",
  "/professor/aulas-semana": "Aulas da semana",
  "/professor/presenca": "Lista de Presença",
  "/professor/diario": "Diário Eletrônico",
}

export default function LayoutProfessor() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const titulo = TITULOS[pathname] ?? "SEDUC Sergipe"

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-header__orgao">SEDUC · SERGIPE</span>
        <div className="app-header__linha">
          <button
            type="button"
            className="app-header__voltar"
            aria-label="Voltar"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <h1 className="app-header__titulo">{titulo}</h1>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <div className="barra-inferior">
        <nav className="tabbar" aria-label="Navegação principal">
          <Link to="/professor" className="tabbar__item tabbar__item--ativo">
            <span className="tabbar__ponto" aria-hidden="true" />
            <Home size={20} aria-hidden="true" />
            <span className="tabbar__rotulo">Início</span>
          </Link>
        </nav>
        <footer className="rodape">©2026 Desenvolvido por SQUAD 60</footer>
      </div>
    </div>
  )
}
