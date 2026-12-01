import { House } from "lucide-react"
import { Link } from "react-router"

function NavegacaoInferior() {
  return (
    <footer className="fixed inset-x-0 bottom-0 z-20">
      <nav
        aria-label="Navegação principal"
        className="grid grid-cols-1 items-center bg-white px-4 py-2"
      >
        <Link
          to="/dge"
          className="mx-auto flex min-w-[96px] flex-col items-center justify-center gap-0.5 rounded-full bg-footer-active px-3 py-1.5 text-[11px] font-semibold text-primary"
        >
          <House className="size-[19px]" aria-hidden="true" />
          <span>Início</span>
        </Link>
      </nav>
      <p className="bg-navy px-4 py-3 text-center text-[11px] text-white/50">
        ©2026 Desenvolvido por SQUAD 60
      </p>
    </footer>
  )
}

export default function DgeAppShell({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-background pb-[100px]">
      {children}
      <NavegacaoInferior />
    </div>
  )
}
