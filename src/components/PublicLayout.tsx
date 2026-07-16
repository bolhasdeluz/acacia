import { useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useGlobalConfig } from '@/lib/hooks'
import { SquareCompassIcon } from '@/components/Layout'

const PUBLIC_NAV = [
  { to: '/', label: 'Início', end: true },
  { to: '/sobre', label: 'Sobre Nós' },
  { to: '/dedicatoria', label: 'Dedicatória' },
  { to: '/servicos', label: 'Serviços' },
  { to: '/membros', label: 'Membros' },
  { to: '/contato', label: 'Contato' },
]

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block px-3 py-2 text-sm transition ${isActive ? 'text-gold-400 font-semibold' : 'text-lodge-100/80 hover:text-gold-400'}`

export function PublicLayout({ children }: { children: ReactNode }) {
  const { firebaseUser, profile } = useAuth()
  const { config } = useGlobalConfig()
  const [mobileOpen, setMobileOpen] = useState(false)

  const entryLink = firebaseUser && profile ? '/painel' : '/login'
  const entryLabel = firebaseUser && profile ? 'Área do Membro' : 'Entrar'

  return (
    <div className="flex min-h-screen flex-col bg-lodge-50">
      <header className="mosaico-bg bg-lodge-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-gold-400">
            <SquareCompassIcon />
            <span className="font-serif text-lg tracking-wide">{config?.nomePlataforma ?? 'Acácia'}</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {PUBLIC_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
            <Link
              to={entryLink}
              className="ml-2 rounded border border-gold-500 px-3 py-1.5 text-sm text-gold-400 transition hover:bg-gold-500 hover:text-lodge-950"
            >
              {entryLabel}
            </Link>
          </nav>

          <button onClick={() => setMobileOpen((v) => !v)} aria-label="Abrir menu" className="text-gold-400 md:hidden">
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        {mobileOpen && (
          <nav className="flex flex-col gap-1 border-t border-gold-500/20 px-6 py-3 md:hidden">
            {PUBLIC_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass} onClick={() => setMobileOpen(false)}>
                {item.label}
              </NavLink>
            ))}
            <Link
              to={entryLink}
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded border border-gold-500 px-3 py-2 text-center text-sm text-gold-400 transition hover:bg-gold-500 hover:text-lodge-950"
            >
              {entryLabel}
            </Link>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-lodge-100 bg-white px-6 py-8 text-center text-sm text-lodge-700">
        <p>
          {config?.nomePlataforma ?? 'Acácia'} — plataforma das Grandes Lojas, lojas, membros e trabalhos.
        </p>
        <p className="mt-1 text-xs text-lodge-700/60">
          {config?.emailContato && <>{config.emailContato} </>}
          {config?.telefoneContato && <>· {config.telefoneContato}</>}
        </p>
      </footer>
    </div>
  )
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}
