import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useGrandLodges, useLodges, useMembers } from '@/lib/hooks'
import { LODGE_GENDER_COLORS } from '@/lib/lodgeColors'
import { LODGE_GENDER_LABELS } from '@/types'
import { formatDate } from '@/lib/date'

export function LodgesMapPage() {
  const { data: lodges } = useLodges()
  const { data: grandLodges } = useGrandLodges()
  const { data: allMembers } = useMembers()
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)

  const grandLodgeNames = Object.fromEntries(grandLodges.map((gl) => [gl.id, gl.nome]))
  const memberCountByLodge = allMembers.reduce<Record<string, number>>((acc, m) => {
    if (m.lodgeId) acc[m.lodgeId] = (acc[m.lodgeId] ?? 0) + 1
    return acc
  }, {})
  const located = lodges.filter((l) => l.latitude != null && l.longitude != null)

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return
    mapRef.current = L.map(mapContainerRef.current).setView([-14.235, -51.9253], 4)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(mapRef.current)
    return () => {
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const markers: L.CircleMarker[] = []

    for (const lodge of located) {
      const count = memberCountByLodge[lodge.id] ?? 0
      const color = LODGE_GENDER_COLORS[lodge.tipo].hex
      const marker = L.circleMarker([lodge.latitude as number, lodge.longitude as number], {
        radius: 8 + Math.min(count, 40) / 4,
        color,
        fillColor: color,
        fillOpacity: 0.75,
        weight: 2,
      })
      marker.bindPopup(
        `<div style="font-family:system-ui,sans-serif;min-width:180px">
          <strong>${escapeHtml(lodge.nome)}</strong> — nº ${escapeHtml(lodge.numero)}<br/>
          <span style="color:${color};font-weight:600">${LODGE_GENDER_LABELS[lodge.tipo]}</span><br/>
          ${escapeHtml(grandLodgeNames[lodge.grandLodgeId] ?? '')}<br/>
          ${escapeHtml(lodge.oriente)}<br/>
          Fundada em ${formatDate(lodge.fundacao)}<br/>
          <strong>${count}</strong> membro(s)
        </div>`,
      )
      marker.addTo(map)
      markers.push(marker)
    }

    return () => {
      markers.forEach((m) => m.remove())
    }
  }, [located, memberCountByLodge, grandLodgeNames])

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-2xl text-lodge-950">Mapa das lojas</h1>
        <p className="text-sm text-lodge-700">
          {located.length} de {lodges.length} loja(s) com localização cadastrada. O tamanho do círculo indica o número de membros.
        </p>
      </div>
      <Legend />
      <div ref={mapContainerRef} className="h-[560px] w-full overflow-hidden rounded-lg border border-lodge-100" />
    </div>
  )
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-4 rounded-lg border border-lodge-100 bg-white px-4 py-3 text-sm">
      {(Object.entries(LODGE_GENDER_LABELS) as [keyof typeof LODGE_GENDER_COLORS, string][]).map(([tipo, label]) => (
        <div key={tipo} className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: LODGE_GENDER_COLORS[tipo].hex }} />
          <span className="text-lodge-700">{label}</span>
        </div>
      ))}
    </div>
  )
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
}
