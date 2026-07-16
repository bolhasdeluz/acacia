import { useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { ROLE_LABELS } from '@/types'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-3 py-2 text-sm transition ${
    isActive ? 'bg-gold-500 text-lodge-950 font-semibold' : 'text-lodge-100/80 hover:bg-lodge-800 hover:text-gold-400'
  }`

const featuredLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded border px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'border-gold-500 bg-gold-500 text-lodge-950'
      : 'border-gold-500/50 text-gold-400 hover:bg-gold-500 hover:text-lodge-950'
  }`

export function Layout({ children }: { children: ReactNode }) {
  const { profile, signOut, demoMode } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className={`flex min-h-screen bg-lodge-50 ${demoMode ? 'pt-7' : ''}`}>
      {demoMode && (
        <div className="fixed inset-x-0 top-0 z-50 bg-gold-500 px-4 py-1.5 text-center text-xs font-medium text-lodge-950">
          Modo demonstração — dados fictícios, nada é salvo permanentemente
        </div>
      )}

      {/* Barra superior mobile */}
      <div
        className={`fixed inset-x-0 z-20 flex items-center justify-between bg-lodge-950 px-4 py-3 md:hidden ${demoMode ? 'top-7' : 'top-0'}`}
      >
        <button onClick={() => setMobileOpen(true)} aria-label="Abrir menu" className="text-gold-400">
          <MenuIcon />
        </button>
        <Link to="/painel" className="flex items-center gap-2 text-gold-400">
          <SquareCompassIcon className="h-6 w-6" />
          <span className="font-serif text-base tracking-wide">Acácia</span>
        </Link>
        {profile?.fotoUrl ? (
          <img src={profile.fotoUrl} alt="" className="h-8 w-8 rounded-full border border-gold-500" />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-lodge-800 text-xs text-gold-400">
            {profile?.nome.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Fundo escurecido ao abrir o menu mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />
      )}

      <aside
        className={`mosaico-bg fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col overflow-y-auto bg-lodge-950 p-4 transition-transform duration-200 md:static md:z-auto md:w-60 md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between px-2">
          <Link to="/painel" className="flex items-center gap-2 text-gold-400" onClick={() => setMobileOpen(false)}>
            <SquareCompassIcon />
            <span className="font-serif text-lg tracking-wide">Acácia</span>
          </Link>
          <button onClick={() => setMobileOpen(false)} aria-label="Fechar menu" className="text-gold-400 md:hidden">
            <CloseIcon />
          </button>
        </div>
        <div className="gold-divider mb-4" />
        <nav className="flex flex-col gap-1" onClick={() => setMobileOpen(false)}>
          <NavLink to="/painel" end className={navLinkClass}>
            Painel
          </NavLink>
          <NavLink to="/lodges" className={navLinkClass}>
            Lojas
          </NavLink>
          <NavLink to="/map" className={navLinkClass}>
            Mapa
          </NavLink>
          {profile && profile.lodgeId && (
            <NavLink to={`/members/${profile.uid}`} className={navLinkClass}>
              Meu perfil
            </NavLink>
          )}

          <div className="gold-divider my-3" />
          <NavLink to="/rede" className={featuredLinkClass}>
            ★ Contrate um Irmão
          </NavLink>
          <NavLink to="/caridade" className={featuredLinkClass}>
            ★ Obras de Caridade
          </NavLink>

          {profile?.role === 'admin' && (
            <>
              <div className="gold-divider my-3" />
              <p className="px-3 text-xs tracking-widest text-gold-500/70 uppercase">Administração</p>
              <NavLink to="/admin/grand-lodges" className={navLinkClass}>
                Grandes Lojas
              </NavLink>
              <NavLink to="/admin/lodges" className={navLinkClass}>
                Gerenciar lojas
              </NavLink>
              <NavLink to="/admin/members" className={navLinkClass}>
                Gerenciar membros
              </NavLink>
              <NavLink to="/admin/settings" className={navLinkClass}>
                Configurações
              </NavLink>
            </>
          )}
        </nav>
        <div className="mt-auto pt-4">
          <div className="gold-divider mb-4" />
          <Link to="/" className="mb-2 block text-center text-xs text-lodge-100/60 hover:text-gold-400 hover:underline">
            Ver site público
          </Link>
          <button
            onClick={signOut}
            className="w-full rounded border border-gold-500/50 px-3 py-2 text-xs text-gold-400 transition hover:bg-gold-500 hover:text-lodge-950"
          >
            Sair
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col pt-14 md:pt-0">
        <header className="hidden items-center justify-between border-b border-lodge-100 bg-white px-6 py-3 md:flex">
          <div />
          {profile && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-lodge-950">{profile.nome}</p>
                <p className="text-xs text-lodge-700">{ROLE_LABELS[profile.role]}</p>
              </div>
              {profile.fotoUrl ? (
                <img src={profile.fotoUrl} alt="" className="h-9 w-9 rounded-full border border-gold-500" />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-lodge-900 text-sm text-gold-400">
                  {profile.nome.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          )}
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}

export function SquareCompassIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 46 L32 14 L52 46" />
      <path d="M20 46 L32 24 L44 46" />
      <circle cx="32" cy="30" r="3" fill="currentColor" stroke="none" />
    </svg>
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
