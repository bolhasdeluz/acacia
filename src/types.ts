import type { Timestamp } from 'firebase/firestore'

/** Papel do usuário na plataforma. */
export type Role = 'admin' | 'venerable' | 'secretary' | 'member'

/** Grau maçônico atual do membro. */
export type MasonicDegree = 'aprendiz' | 'companheiro' | 'mestre'

export type UserStatus = 'pendente' | 'ativo' | 'inativo'

export interface DegreeHistoryEntry {
  grau: MasonicDegree
  data: Timestamp
}

/** Perfil de um membro (documento em users/{uid}). */
export interface AppUser {
  uid: string
  nome: string
  email: string
  fotoUrl: string | null
  role: Role
  lodgeId: string | null
  status: UserStatus
  grauAtual: MasonicDegree | null
  /** Data de iniciação (entrada na loja). */
  dataEntrada: Timestamp | null
  /** Data de elevação ao grau de Companheiro. */
  dataNivelamento: Timestamp | null
  /** Data de exaltação ao grau de Mestre. */
  dataExaltacao: Timestamp | null
  historicoGraus: DegreeHistoryEntry[]
  createdAt: Timestamp
}

export type LodgeStatus = 'ativa' | 'inativa'

/** Loja maçônica (documento em lodges/{lodgeId}). */
export interface Lodge {
  id: string
  nome: string
  numero: string
  oriente: string
  fundacao: Timestamp | null
  venerableId: string | null
  secretaryId: string | null
  status: LodgeStatus
  createdAt: Timestamp
}

/** Funil de um trabalho: agendado -> entregue -> apresentado (ou arquivado). */
export type WorkStatus = 'agendado' | 'entregue' | 'apresentado' | 'arquivado'

/** Trabalho de um membro (documento em works/{workId}). */
export interface Work {
  id: string
  authorId: string
  authorName: string
  lodgeId: string
  titulo: string
  tema: string
  resumo: string
  status: WorkStatus
  /** Data prevista para a próxima apresentação. */
  dataAgendada: Timestamp | null
  dataEntrega: Timestamp | null
  dataApresentacao: Timestamp | null
  arquivoUrl: string | null
  createdAt: Timestamp
  updatedAt: Timestamp
}

/** Tópico de fórum (documento em lodges/{lodgeId}/forumThreads/{threadId}). */
export interface ForumThread {
  id: string
  lodgeId: string
  titulo: string
  authorId: string
  authorName: string
  createdAt: Timestamp
  lastReplyAt: Timestamp
  repliesCount: number
}

/** Mensagem de um tópico (documento em .../forumThreads/{threadId}/posts/{postId}). */
export interface ForumPost {
  id: string
  authorId: string
  authorName: string
  conteudo: string
  createdAt: Timestamp
}

export type AgendaEventType = 'sessao' | 'instrucao' | 'evento'

/** Evento da agenda de uma loja (documento em lodges/{lodgeId}/events/{eventId}). */
export interface AgendaEvent {
  id: string
  lodgeId: string
  titulo: string
  descricao: string
  tipo: AgendaEventType
  data: Timestamp
  createdBy: string
  createdAt: Timestamp
}

/** Configuração global da plataforma (documento único config/global). */
export interface GlobalConfig {
  nomeGrandeLoja: string
  nomeGraoMestre: string
  anoFundacao: string
  permitirAutoCadastro: boolean
  updatedAt: Timestamp | null
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador da Grande Loja',
  venerable: 'Venerável Mestre',
  secretary: 'Secretário',
  member: 'Membro',
}

export const DEGREE_LABELS: Record<MasonicDegree, string> = {
  aprendiz: 'Aprendiz',
  companheiro: 'Companheiro',
  mestre: 'Mestre',
}

export const WORK_STATUS_LABELS: Record<WorkStatus, string> = {
  agendado: 'Agendado',
  entregue: 'Entregue',
  apresentado: 'Apresentado',
  arquivado: 'Arquivado',
}

/** Cargos com privilégios de administração dentro de uma loja específica. */
export function isLodgeAdminRole(role: Role): boolean {
  return role === 'venerable' || role === 'secretary'
}
