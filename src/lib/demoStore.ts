import { Timestamp } from 'firebase/firestore'
import {
  DEMO_ADMIN_UID,
  demoAgendaEvents,
  demoCharityActions,
  demoConfig,
  demoForumPosts,
  demoForumThreads,
  demoGrandLodges,
  demoLodges,
  demoMembers,
  demoRelatives,
  demoServices,
  demoWorks,
} from '@/lib/demoData'
import type {
  AgendaEvent,
  AgendaEventType,
  AppUser,
  CharityAction,
  CharityActionType,
  FamilyRelative,
  ForumPost,
  ForumThread,
  GlobalConfig,
  GrandLodge,
  Lodge,
  LodgeGender,
  LodgeStatus,
  MasonicDegree,
  RelativeGeneration,
  RelativeStatus,
  Role,
  ServiceListing,
  UserStatus,
  Work,
  WorkStatus,
} from '@/types'

const DEMO_MODE_KEY = 'acacia-demo-mode'
const DEMO_UID_KEY = 'acacia-demo-uid'

/** Referência estável para "sem itens" — nunca criar um array novo em um getSnapshot. */
export const EMPTY_ARRAY: never[] = []

interface State {
  demoActive: boolean
  demoUid: string
  grandLodges: GrandLodge[]
  lodges: Lodge[]
  users: AppUser[]
  works: Work[]
  forumThreads: Record<string, ForumThread[]>
  forumPosts: Record<string, ForumPost[]>
  agendaEvents: Record<string, AgendaEvent[]>
  relatives: Record<string, FamilyRelative[]>
  services: ServiceListing[]
  charityActions: CharityAction[]
  config: GlobalConfig
}

// Clona só a estrutura (Record de arrays), preservando as instâncias de
// Timestamp por referência — são imutáveis, e structuredClone as destruiria
// (perderiam o protótipo e o método toDate(), virando objetos comuns).
function cloneRecordOfArrays<T>(record: Record<string, T[]>): Record<string, T[]> {
  const result: Record<string, T[]> = {}
  for (const key of Object.keys(record)) result[key] = [...record[key]]
  return result
}

function freshState(): State {
  return {
    demoActive: typeof window !== 'undefined' && localStorage.getItem(DEMO_MODE_KEY) === '1',
    demoUid: (typeof window !== 'undefined' && localStorage.getItem(DEMO_UID_KEY)) || DEMO_ADMIN_UID,
    grandLodges: [...demoGrandLodges],
    lodges: [...demoLodges],
    users: [...demoMembers],
    works: [...demoWorks],
    forumThreads: cloneRecordOfArrays(demoForumThreads),
    forumPosts: cloneRecordOfArrays(demoForumPosts),
    agendaEvents: cloneRecordOfArrays(demoAgendaEvents),
    relatives: cloneRecordOfArrays(demoRelatives),
    services: [...demoServices],
    charityActions: [...demoCharityActions],
    config: { ...demoConfig },
  }
}

let state = freshState()
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function newId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random()}`
}

export const demoStore = {
  subscribe,

  isActive() {
    return state.demoActive
  },
  getCurrentUid() {
    return state.demoUid
  },
  activate(uid: string = DEMO_ADMIN_UID) {
    state = { ...state, demoActive: true, demoUid: uid }
    if (typeof window !== 'undefined') {
      localStorage.setItem(DEMO_MODE_KEY, '1')
      localStorage.setItem(DEMO_UID_KEY, uid)
    }
    emit()
  },
  deactivate() {
    // Reinicia todos os dados para o estado original de simulação ao sair.
    state = freshState()
    state.demoActive = false
    state.demoUid = DEMO_ADMIN_UID
    if (typeof window !== 'undefined') localStorage.removeItem(DEMO_UID_KEY)
    if (typeof window !== 'undefined') localStorage.removeItem(DEMO_MODE_KEY)
    emit()
  },

  getGrandLodges: () => state.grandLodges,
  getLodges: () => state.lodges,
  getUsers: () => state.users,
  getWorks: () => state.works,
  // Retornam uma referência estável (EMPTY_ARRAY) quando a chave não existe
  // ainda — useSyncExternalStore exige que getSnapshot não crie um valor novo
  // a cada chamada, ou o React entra em loop infinito de re-render.
  getForumThreads: (lodgeId: string) => state.forumThreads[lodgeId] ?? EMPTY_ARRAY,
  getForumPosts: (lodgeId: string, threadId: string) => state.forumPosts[`${lodgeId}/${threadId}`] ?? EMPTY_ARRAY,
  getAgendaEvents: (lodgeId: string) => state.agendaEvents[lodgeId] ?? EMPTY_ARRAY,
  getRelatives: (uid: string) => state.relatives[uid] ?? EMPTY_ARRAY,
  getServices: () => state.services,
  getCharityActions: () => state.charityActions,
  getConfig: () => state.config,

  // ---- Grandes Lojas ----
  createGrandLodge(input: { nome: string; sigla: string; tipo: LodgeGender; fundacao: Date | null; sede: string }) {
    const grandLodge: GrandLodge = {
      id: newId(),
      nome: input.nome,
      sigla: input.sigla,
      tipo: input.tipo,
      fundacao: input.fundacao ? Timestamp.fromDate(input.fundacao) : null,
      sede: input.sede,
      createdAt: Timestamp.now(),
    }
    state = { ...state, grandLodges: [...state.grandLodges, grandLodge] }
    emit()
  },
  updateGrandLodge(id: string, input: Partial<{ nome: string; sigla: string; tipo: LodgeGender; sede: string }>) {
    state = { ...state, grandLodges: state.grandLodges.map((gl) => (gl.id === id ? { ...gl, ...input } : gl)) }
    emit()
  },

  // ---- Lojas ----
  createLodge(input: {
    nome: string
    numero: string
    oriente: string
    tipo: LodgeGender
    grandLodgeId: string
    fundacao: Date | null
    latitude: number | null
    longitude: number | null
  }) {
    const lodge: Lodge = {
      id: newId(),
      nome: input.nome,
      numero: input.numero,
      oriente: input.oriente,
      tipo: input.tipo,
      grandLodgeId: input.grandLodgeId,
      fundacao: input.fundacao ? Timestamp.fromDate(input.fundacao) : null,
      venerableId: null,
      secretaryId: null,
      status: 'ativa',
      latitude: input.latitude,
      longitude: input.longitude,
      createdAt: Timestamp.now(),
    }
    state = { ...state, lodges: [...state.lodges, lodge] }
    emit()
  },
  updateLodge(
    id: string,
    input: Partial<{
      nome: string
      numero: string
      oriente: string
      tipo: LodgeGender
      grandLodgeId: string
      latitude: number | null
      longitude: number | null
      venerableId: string | null
      secretaryId: string | null
      status: LodgeStatus
    }>,
  ) {
    state = { ...state, lodges: state.lodges.map((l) => (l.id === id ? { ...l, ...input } : l)) }
    emit()
  },

  // ---- Membros ----
  assignMemberToLodge(uid: string, lodgeId: string | null) {
    state = { ...state, users: state.users.map((u) => (u.uid === uid ? { ...u, lodgeId } : u)) }
    emit()
  },
  updateMemberRole(uid: string, role: Role) {
    state = { ...state, users: state.users.map((u) => (u.uid === uid ? { ...u, role } : u)) }
    emit()
  },
  updateMemberStatus(uid: string, status: UserStatus) {
    state = { ...state, users: state.users.map((u) => (u.uid === uid ? { ...u, status } : u)) }
    emit()
  },
  updateMemberProfile(
    uid: string,
    input: Partial<{
      nome: string
      dataEntrada: Date | null
      dataNivelamento: Date | null
      dataExaltacao: Date | null
      grauAtual: MasonicDegree | null
    }>,
  ) {
    const patch: Partial<AppUser> = { ...input } as Partial<AppUser>
    if (input.dataEntrada !== undefined) patch.dataEntrada = input.dataEntrada ? Timestamp.fromDate(input.dataEntrada) : null
    if (input.dataNivelamento !== undefined) patch.dataNivelamento = input.dataNivelamento ? Timestamp.fromDate(input.dataNivelamento) : null
    if (input.dataExaltacao !== undefined) patch.dataExaltacao = input.dataExaltacao ? Timestamp.fromDate(input.dataExaltacao) : null
    state = { ...state, users: state.users.map((u) => (u.uid === uid ? { ...u, ...patch } : u)) }
    emit()
  },
  registerDegreeAdvancement(uid: string, grau: MasonicDegree, data: Date) {
    const field = grau === 'companheiro' ? 'dataNivelamento' : grau === 'mestre' ? 'dataExaltacao' : 'dataEntrada'
    const dataTs = Timestamp.fromDate(data)
    state = {
      ...state,
      users: state.users.map((u) =>
        u.uid === uid ? { ...u, grauAtual: grau, [field]: dataTs, historicoGraus: [...u.historicoGraus, { grau, data: dataTs }] } : u,
      ),
    }
    emit()
  },

  // ---- Trabalhos ----
  createWork(input: { authorId: string; authorName: string; lodgeId: string; titulo: string; tema: string; resumo: string; dataAgendada: Date | null }) {
    const work: Work = {
      id: newId(),
      ...input,
      status: 'agendado',
      dataAgendada: input.dataAgendada ? Timestamp.fromDate(input.dataAgendada) : null,
      dataEntrega: null,
      dataApresentacao: null,
      arquivoUrl: null,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    }
    state = { ...state, works: [...state.works, work] }
    emit()
  },
  updateWorkStatus(workId: string, status: WorkStatus, extra: Partial<{ dataEntrega: Date; dataApresentacao: Date; arquivoUrl: string }> = {}) {
    const patch: Partial<Work> = { status, updatedAt: Timestamp.now() }
    if (extra.dataEntrega) patch.dataEntrega = Timestamp.fromDate(extra.dataEntrega)
    if (extra.dataApresentacao) patch.dataApresentacao = Timestamp.fromDate(extra.dataApresentacao)
    if (extra.arquivoUrl) patch.arquivoUrl = extra.arquivoUrl
    state = { ...state, works: state.works.map((w) => (w.id === workId ? { ...w, ...patch } : w)) }
    emit()
  },

  // ---- Fórum ----
  createForumThread(lodgeId: string, titulo: string, authorId: string, authorName: string) {
    const thread: ForumThread = {
      id: newId(),
      lodgeId,
      titulo,
      authorId,
      authorName,
      createdAt: Timestamp.now(),
      lastReplyAt: Timestamp.now(),
      repliesCount: 0,
    }
    state = { ...state, forumThreads: { ...state.forumThreads, [lodgeId]: [thread, ...(state.forumThreads[lodgeId] ?? [])] } }
    emit()
  },
  createForumPost(lodgeId: string, threadId: string, authorId: string, authorName: string, conteudo: string) {
    const post: ForumPost = { id: newId(), authorId, authorName, conteudo, createdAt: Timestamp.now() }
    const key = `${lodgeId}/${threadId}`
    state = {
      ...state,
      forumPosts: { ...state.forumPosts, [key]: [...(state.forumPosts[key] ?? []), post] },
      forumThreads: {
        ...state.forumThreads,
        [lodgeId]: (state.forumThreads[lodgeId] ?? []).map((t) =>
          t.id === threadId ? { ...t, lastReplyAt: Timestamp.now(), repliesCount: t.repliesCount + 1 } : t,
        ),
      },
    }
    emit()
  },

  // ---- Agenda ----
  createAgendaEvent(input: { lodgeId: string; titulo: string; descricao: string; tipo: AgendaEventType; data: Date; createdBy: string }) {
    const event: AgendaEvent = { id: newId(), ...input, data: Timestamp.fromDate(input.data), createdAt: Timestamp.now() }
    state = { ...state, agendaEvents: { ...state.agendaEvents, [input.lodgeId]: [...(state.agendaEvents[input.lodgeId] ?? []), event] } }
    emit()
  },

  // ---- Árvore genealógica ----
  addRelative(
    ownerUid: string,
    input: {
      nome: string
      parentesco: string
      geracao: RelativeGeneration
      linkedUserId: string | null
      lodgeName: string | null
      grauAtual: MasonicDegree | null
      dataEntrada: Date | null
      status: RelativeStatus
      dataFalecimento: Date | null
      observacoes: string
    },
  ) {
    const relative: FamilyRelative = {
      id: newId(),
      ownerUid,
      ...input,
      dataEntrada: input.dataEntrada ? Timestamp.fromDate(input.dataEntrada) : null,
      dataFalecimento: input.dataFalecimento ? Timestamp.fromDate(input.dataFalecimento) : null,
      createdAt: Timestamp.now(),
    }
    state = { ...state, relatives: { ...state.relatives, [ownerUid]: [...(state.relatives[ownerUid] ?? []), relative] } }
    emit()
  },
  updateRelative(ownerUid: string, relativeId: string, input: Partial<Omit<FamilyRelative, 'id' | 'ownerUid' | 'createdAt'>>) {
    state = {
      ...state,
      relatives: {
        ...state.relatives,
        [ownerUid]: (state.relatives[ownerUid] ?? []).map((r) => (r.id === relativeId ? { ...r, ...input } : r)),
      },
    }
    emit()
  },
  deleteRelative(ownerUid: string, relativeId: string) {
    state = { ...state, relatives: { ...state.relatives, [ownerUid]: (state.relatives[ownerUid] ?? []).filter((r) => r.id !== relativeId) } }
    emit()
  },

  // ---- Rede "Contrate um Irmão" ----
  upsertServiceListing(
    uid: string,
    input: { nome: string; fotoUrl: string | null; lodgeId: string | null; categoria: string; titulo: string; descricao: string; contato: string; ativo: boolean },
  ) {
    const existing = state.services.find((s) => s.uid === uid)
    const listing: ServiceListing = {
      uid,
      ...input,
      createdAt: existing?.createdAt ?? Timestamp.now(),
      updatedAt: Timestamp.now(),
    }
    state = { ...state, services: existing ? state.services.map((s) => (s.uid === uid ? listing : s)) : [...state.services, listing] }
    emit()
  },
  deleteServiceListing(uid: string) {
    state = { ...state, services: state.services.filter((s) => s.uid !== uid) }
    emit()
  },

  // ---- Obras de caridade ----
  createCharityAction(input: {
    titulo: string
    organizacao: string
    tipo: CharityActionType
    descricao: string
    valor: number | null
    data: Date
    lodgeId: string | null
    responsavelId: string
    responsavelNome: string
  }) {
    const action: CharityAction = { id: newId(), ...input, data: Timestamp.fromDate(input.data), createdAt: Timestamp.now() }
    state = { ...state, charityActions: [action, ...state.charityActions] }
    emit()
  },
  deleteCharityAction(actionId: string) {
    state = { ...state, charityActions: state.charityActions.filter((a) => a.id !== actionId) }
    emit()
  },

  // ---- Configuração global ----
  updateGlobalConfig(input: Partial<Omit<GlobalConfig, 'updatedAt'>>) {
    state = { ...state, config: { ...state.config, ...input, updatedAt: Timestamp.now() } }
    emit()
  },
}
