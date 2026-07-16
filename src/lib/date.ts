import type { Timestamp } from 'firebase/firestore'

export function formatDate(value: Timestamp | Date | null | undefined): string {
  if (!value) return '—'
  const date = 'toDate' in value ? value.toDate() : value
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date)
}

export function toInputDate(value: Timestamp | Date | null | undefined): string {
  if (!value) return ''
  const date = 'toDate' in value ? value.toDate() : value
  return date.toISOString().slice(0, 10)
}
