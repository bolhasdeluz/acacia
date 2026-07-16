import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useGlobalConfig } from '@/lib/hooks'
import { SquareCompassIcon } from '@/components/Layout'

export function LoginPage() {
  const { firebaseUser, loading, signInWithGoogle } = useAuth()
  const { config } = useGlobalConfig()

  if (!loading && firebaseUser) return <Navigate to="/painel" replace />

  return (
    <div className="mosaico-bg flex min-h-screen items-center justify-center bg-lodge-950 p-6">
      <div className="w-full max-w-sm rounded-lg border border-gold-500/40 bg-lodge-900 p-8 text-center shadow-2xl">
        <div className="mb-4 flex justify-center text-gold-400">
          <SquareCompassIcon className="h-14 w-14" />
        </div>
        <h1 className="mb-1 font-serif text-2xl text-gold-400">{config?.nomePlataforma ?? 'Acácia'}</h1>
        <p className="mb-8 text-sm text-lodge-100/70">Plataforma das Grandes Lojas, lojas, membros e trabalhos</p>
        <button
          onClick={() => signInWithGoogle()}
          className="flex w-full items-center justify-center gap-3 rounded bg-gold-500 px-4 py-3 text-sm font-semibold text-lodge-950 transition hover:bg-gold-400"
        >
          <GoogleIcon />
          Entrar com Google
        </button>
        <p className="mt-6 text-xs text-lodge-100/50">
          Acesso restrito a membros convidados. Após o primeiro acesso, aguarde a vinculação à sua loja.
        </p>

        <DemoPasswordLogin />
      </div>
    </div>
  )
}

function DemoPasswordLogin() {
  const { signInDemo } = useAuth()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(false)
    try {
      const ok = await signInDemo(password)
      if (!ok) setError(true)
    } finally {
      setLoading(false)
    }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="mt-4 text-xs text-lodge-100/40 hover:text-gold-400 hover:underline">
        Ainda sem Google configurado? Acesso provisório por senha
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-2 border-t border-gold-500/20 pt-4 text-left">
      <label className="block text-xs text-lodge-100/60">Senha de acesso provisório</label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full rounded border border-gold-500/30 bg-lodge-950 px-3 py-2 text-sm text-lodge-100"
        autoFocus
      />
      {error && <p className="text-xs text-red-400">Senha incorreta.</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded border border-gold-500/50 px-3 py-2 text-sm text-gold-400 transition hover:bg-gold-500 hover:text-lodge-950 disabled:opacity-50"
      >
        {loading ? 'Entrando…' : 'Entrar provisoriamente'}
      </button>
      <p className="text-xs text-lodge-100/40">
        Acesso temporário sem Google, apenas enquanto o login definitivo não está configurado. Remova este
        botão do código assim que o login com Google estiver pronto.
      </p>
    </form>
  )
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.48-1.13 2.73-2.4 3.58v3h3.87c2.26-2.08 3.58-5.15 3.58-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.95H1.28v3.09C3.25 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.28C.46 8.24 0 10.06 0 12s.46 3.76 1.28 5.38z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.28 6.62l3.99 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  )
}
