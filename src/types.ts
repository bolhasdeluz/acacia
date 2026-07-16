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

/** Composição de gênero de uma loja ou Grande Loja. */
export type LodgeGender = 'masculina' | 'feminina' | 'mista'

/** Grande Loja / Potência (documento em grandLodges/{grandLodgeId}). Pode haver várias, cada uma com sua própria jurisdição. */
export interface GrandLodge {
  id: string
  nome: string
  sigla: string
  tipo: LodgeGender
  fundacao: Timestamp | null
  sede: string
  createdAt: Timestamp
}

/** Loja maçônica (documento em lodges/{lodgeId}). */
export interface Lodge {
  id: string
  nome: string
  numero: string
  oriente: string
  tipo: LodgeGender
  grandLodgeId: string
  fundacao: Timestamp | null
  venerableId: string | null
  secretaryId: string | null
  status: LodgeStatus
  /** Coordenadas para exibição no mapa de lojas. */
  latitude: number | null
  longitude: number | null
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

/** Configuração global da plataforma, compartilhada por todas as Grandes Lojas (documento único config/global). */
export interface GlobalConfig {
  nomePlataforma: string
  permitirAutoCadastro: boolean
  /** Textos e contatos exibidos no site público, antes do login. */
  sobreTexto: string
  dedicatoriaTexto: string
  emailContato: string
  telefoneContato: string
  enderecoContato: string
  updatedAt: Timestamp | null
}

export type RelativeStatus = 'ativo' | 'inativo' | 'falecido'

/** Grau de geração em relação ao membro, usado para posicionar o parente na árvore genealógica. */
export type RelativeGeneration = 'ascendente' | 'mesma_geracao' | 'descendente'

/**
 * Ficha de um parente maçom de um membro (documento em users/{uid}/relatives/{relativeId}).
 * Pode ou não corresponder a outro membro cadastrado na plataforma (linkedUserId).
 */
export interface FamilyRelative {
  id: string
  ownerUid: string
  nome: string
  parentesco: string
  geracao: RelativeGeneration
  linkedUserId: string | null
  lodgeName: string | null
  grauAtual: MasonicDegree | null
  dataEntrada: Timestamp | null
  status: RelativeStatus
  dataFalecimento: Timestamp | null
  observacoes: string
  createdAt: Timestamp
}

/**
 * Anúncio de serviço de um membro, para a rede "Contrate um Irmão"
 * (documento em services/{uid} — um anúncio por membro).
 */
export interface ServiceListing {
  uid: string
  nome: string
  fotoUrl: string | null
  lodgeId: string | null
  categoria: string
  titulo: string
  descricao: string
  contato: string
  ativo: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type CharityActionType = 'doacao' | 'parceria' | 'campanha'

/** Registro de uma ação de caridade: doação, parceria ou campanha (documento em charityActions/{id}). */
export interface CharityAction {
  id: string
  titulo: string
  organizacao: string
  tipo: CharityActionType
  descricao: string
  valor: number | null
  data: Timestamp
  lodgeId: string | null
  responsavelId: string
  responsavelNome: string
  createdAt: Timestamp
}

export const CHARITY_ACTION_TYPE_LABELS: Record<CharityActionType, string> = {
  doacao: 'Doação',
  parceria: 'Parceria',
  campanha: 'Campanha',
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

export const LODGE_GENDER_LABELS: Record<LodgeGender, string> = {
  masculina: 'Masculina',
  feminina: 'Feminina',
  mista: 'Mista',
}

export const RELATIVE_STATUS_LABELS: Record<RelativeStatus, string> = {
  ativo: 'Ativo',
  inativo: 'Inativo',
  falecido: 'Falecido',
}

/** Cargos com privilégios de administração dentro de uma loja específica. */
export function isLodgeAdminRole(role: Role): boolean {
  return role === 'venerable' || role === 'secretary'
}
