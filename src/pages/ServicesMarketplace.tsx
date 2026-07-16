import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useLodges, useMyService, useServices } from '@/lib/hooks'
import { deleteServiceListing, upsertServiceListing } from '@/lib/actions'
import type { ServiceListing } from '@/types'

export function ServicesMarketplacePage() {
  const { profile } = useAuth()
  const { data: services } = useServices()
  const { data: lodges } = useLodges()
  const [search, setSearch] = useState('')

  const lodgeNames = Object.fromEntries(lodges.map((l) => [l.id, l.nome]))
  const filtered = services.filter((s) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return s.nome.toLowerCase().includes(q) || s.categoria.toLowerCase().includes(q) || s.titulo.toLowerCase().includes(q)
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-lodge-950">Contrate um Irmão</h1>
        <p className="text-sm text-lodge-700">
          Uma rede de serviços entre membros: veja com o que cada um trabalha e se ajudem mutuamente.
        </p>
      </div>

      {profile && <MyListingForm uid={profile.uid} nome={profile.nome} fotoUrl={profile.fotoUrl} lodgeId={profile.lodgeId} />}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por nome, categoria ou título…"
        className="w-full max-w-md rounded border border-lodge-100 px-3 py-2 text-sm"
      />

      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-lodge-700/70">Nenhum anúncio encontrado.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <ServiceCard key={service.uid} service={service} lodgeName={service.lodgeId ? lodgeNames[service.lodgeId] : undefined} />
          ))}
        </div>
      )}
    </div>
  )
}

function ServiceCard({ service, lodgeName }: { service: ServiceListing; lodgeName?: string }) {
  return (
    <div className="rounded-lg border border-lodge-100 bg-white p-5">
      <div className="mb-2 flex items-center gap-3">
        {service.fotoUrl ? (
          <img src={service.fotoUrl} alt="" className="h-10 w-10 rounded-full" />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-lodge-900 text-sm text-gold-400">
            {service.nome.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <Link to={`/members/${service.uid}`} className="font-medium text-lodge-950 hover:text-gold-600 hover:underline">
            {service.nome}
          </Link>
          {lodgeName && <p className="text-xs text-lodge-700/70">{lodgeName}</p>}
        </div>
      </div>
      <p className="text-xs tracking-wide text-gold-600 uppercase">{service.categoria}</p>
      <p className="font-serif text-base text-lodge-950">{service.titulo}</p>
      <p className="mt-1 text-sm text-lodge-700">{service.descricao}</p>
      <p className="mt-3 rounded bg-lodge-50 px-2 py-1 text-xs text-lodge-800">{service.contato}</p>
    </div>
  )
}

function MyListingForm({
  uid,
  nome,
  fotoUrl,
  lodgeId,
}: {
  uid: string
  nome: string
  fotoUrl: string | null
  lodgeId: string | null
}) {
  const { service } = useMyService(uid)
  const [editing, setEditing] = useState(false)
  const [categoria, setCategoria] = useState(service?.categoria ?? '')
  const [titulo, setTitulo] = useState(service?.titulo ?? '')
  const [descricao, setDescricao] = useState(service?.descricao ?? '')
  const [contato, setContato] = useState(service?.contato ?? '')
  const [saving, setSaving] = useState(false)

  if (!editing && service) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold-500/40 bg-gold-100/30 p-4">
        <div>
          <p className="text-sm text-lodge-800">
            Seu anúncio: <strong>{service.titulo}</strong> ({service.categoria}){' '}
            {!service.ativo && <span className="text-lodge-700/60">— inativo</span>}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => setEditing(true)} className="rounded border border-gold-600 px-3 py-1 text-xs text-gold-600 hover:bg-gold-500 hover:text-lodge-950">
            Editar
          </button>
          <button onClick={() => deleteServiceListing(uid)} className="rounded border border-red-300 px-3 py-1 text-xs text-red-600 hover:bg-red-50">
            Remover
          </button>
        </div>
      </div>
    )
  }

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="w-full rounded-lg border border-dashed border-gold-500 p-4 text-center text-sm text-gold-600 hover:bg-gold-100/30"
      >
        + Anunciar meu serviço
      </button>
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!categoria.trim() || !titulo.trim() || !contato.trim()) return
    setSaving(true)
    try {
      await upsertServiceListing(uid, {
        nome,
        fotoUrl,
        lodgeId,
        categoria: categoria.trim(),
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        contato: contato.trim(),
        ativo: true,
      })
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-gold-500/40 bg-white p-4">
      <h3 className="font-serif text-lg text-lodge-950">Meu anúncio de serviço</h3>
      <div className="flex flex-wrap gap-3">
        <input value={categoria} onChange={(e) => setCategoria(e.target.value)} placeholder="Categoria (ex: Advocacia)" required className="w-48 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título (ex: Advogado tributarista)" required className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm" />
      </div>
      <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Descrição do serviço" rows={2} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
      <input value={contato} onChange={(e) => setContato(e.target.value)} placeholder="Contato (telefone, e-mail ou WhatsApp)" required className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50">
          Salvar anúncio
        </button>
        <button type="button" onClick={() => setEditing(false)} className="rounded border border-lodge-100 px-4 py-2 text-sm text-lodge-700">
          Cancelar
        </button>
      </div>
    </form>
  )
}
