import type { ReactNode } from 'react'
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
  `px-3 py-2 text-sm transition ${isActive ? 'text-gold-400 font-semibold' : 'text-lodge-100/80 hover:text-gold-400'}`

export function PublicLayout({ children }: { children: ReactNode }) {
  const { firebaseUser, profile } = useAuth()
  const { config } = useGlobalConfig()

  return (
    <div className="flex min-h-screen flex-col bg-lodge-50">
      <header className="mosaico-bg bg-lodge-950">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-gold-400">
            <SquareCompassIcon />
            <span className="font-serif text-lg tracking-wide">{config?.nomePlataforma ?? 'Acácia'}</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            {PUBLIC_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
            <Link
              to={firebaseUser && profile ? '/painel' : '/login'}
              className="ml-2 rounded border border-gold-500 px-3 py-1.5 text-sm text-gold-400 transition hover:bg-gold-500 hover:text-lodge-950"
            >
              {firebaseUser && profile ? 'Área do Membro' : 'Entrar'}
            </Link>
          </nav>
        </div>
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
