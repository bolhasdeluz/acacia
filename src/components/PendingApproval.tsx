import { useAuth } from '@/contexts/AuthContext'

export function PendingApproval({ inativo = false }: { inativo?: boolean }) {
  const { profile, signOut } = useAuth()

  return (
    <div className="mosaico-bg flex min-h-screen items-center justify-center bg-lodge-950 p-6">
      <div className="max-w-md rounded-lg border border-gold-500/40 bg-lodge-900 p-8 text-center text-lodge-100 shadow-xl">
        <div className="gold-divider mb-6" />
        <h1 className="mb-2 text-2xl text-gold-400">
          {inativo ? 'Acesso desativado' : 'Cadastro em análise'}
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-lodge-100/80">
          {inativo
            ? 'Seu acesso a esta oficina foi desativado. Procure a secretaria da sua loja ou a administração da Grande Loja para mais informações.'
            : `Olá, ${profile?.nome ?? ''}. Seu cadastro foi recebido e aguarda a vinculação a uma loja pela secretaria ou pela administração da Grande Loja. Volte em breve.`}
        </p>
        <button
          onClick={signOut}
          className="rounded border border-gold-500 px-4 py-2 text-sm text-gold-400 transition hover:bg-gold-500 hover:text-lodge-950"
        >
          Sair
        </button>
      </div>
    </div>
  )
}
