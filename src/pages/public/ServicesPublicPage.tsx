const ITEMS = [
  {
    title: 'Gestão de lojas e membros',
    text: 'Cada loja tem seu próprio perfil, com membros, graus, datas de entrada e nivelamento, fórum e agenda.',
  },
  {
    title: 'Acompanhamento de trabalhos',
    text: 'Funil de trabalhos (agendado → entregue → apresentado), visível pelo autor, pela loja e pela Grande Loja.',
  },
  {
    title: 'Contrate um Irmão',
    text: 'Rede interna de serviços: membros anunciam sua profissão e especialidade para que outros membros os contratem, fortalecendo a economia entre irmãos.',
  },
  {
    title: 'Obras de caridade',
    text: 'Registro coletivo de doações, parcerias e campanhas — ONGs e centros que as lojas apoiam, visível a todos os membros.',
  },
  {
    title: 'Árvore genealógica maçônica',
    text: 'Cada membro pode registrar parentes maçons, incluindo falecidos e inativos, preservando a memória e as ligações entre famílias e lojas.',
  },
  {
    title: 'Mapa das lojas',
    text: 'Visualização geográfica de todas as lojas, com cor por tipo (masculina, feminina, mista) e número de membros.',
  },
]

export function ServicesPublicPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="mb-2 font-serif text-3xl text-lodge-950">Serviços</h1>
      <p className="mb-10 max-w-2xl text-lodge-700">
        O que oferecemos às Grandes Lojas, lojas e membros que fazem parte desta plataforma.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {ITEMS.map((item) => (
          <div key={item.title} className="rounded-lg border border-lodge-100 bg-white p-6">
            <h2 className="mb-2 font-serif text-lg text-lodge-950">{item.title}</h2>
            <p className="text-sm text-lodge-700">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
