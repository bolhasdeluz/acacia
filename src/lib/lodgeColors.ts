import type { LodgeGender } from '@/types'

// Paleta categórica validada (dataviz skill): ordem fixa, não trocar por estética.
// Contraste da magenta (feminina) fica abaixo de 3:1 em fundo claro — por isso o
// tipo da loja é sempre exibido como texto junto da cor (nunca só a cor).
export const LODGE_GENDER_COLORS: Record<LodgeGender, { hex: string; bg: string; text: string }> = {
  masculina: { hex: '#2a78d6', bg: 'bg-blue-100', text: 'text-blue-700' },
  feminina: { hex: '#e87ba4', bg: 'bg-pink-100', text: 'text-pink-700' },
  mista: { hex: '#008300', bg: 'bg-green-100', text: 'text-green-700' },
}
