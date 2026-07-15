import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore'
import { db } from '@/firebase'
import type {
  AgendaEventType,
  CharityActionType,
  FamilyRelative,
  GlobalConfig,
  LodgeGender,
  LodgeStatus,
  MasonicDegree,
  RelativeGeneration,
  RelativeStatus,
  Role,
  UserStatus,
  WorkStatus,
} from '@/types'

// ---- Grandes Lojas ----

export async function createGrandLodge(input: { nome: string; sigla: string; tipo: LodgeGender; fundacao: Date | null; sede: string }) {
  await addDoc(collection(db, 'grandLodges'), {
    ...input,
    createdAt: serverTimestamp(),
  })
}

export async function updateGrandLodge(
  grandLodgeId: string,
  input: Partial<{ nome: string; sigla: string; tipo: LodgeGender; sede: string }>,
) {
  await updateDoc(doc(db, 'grandLodges', grandLodgeId), input)
}

// ---- Lojas ----

export async function createLodge(input: {
  nome: string
  numero: string
  oriente: string
  tipo: LodgeGender
  grandLodgeId: string
  fundacao: Date | null
  latitude: number | null
  longitude: number | null
}) {
  await addDoc(collection(db, 'lodges'), {
    ...input,
    venerableId: null,
    secretaryId: null,
    status: 'ativa' satisfies LodgeStatus,
    createdAt: serverTimestamp(),
  })
}

export async function updateLodge(
  lodgeId: string,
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
  await updateDoc(doc(db, 'lodges', lodgeId), input)
}

// ---- Membros ----

export async function assignMemberToLodge(uid: string, lodgeId: string | null) {
  await updateDoc(doc(db, 'users', uid), { lodgeId })
}

export async function updateMemberRole(uid: string, role: Role) {
  await updateDoc(doc(db, 'users', uid), { role })
}

export async function updateMemberStatus(uid: string, status: UserStatus) {
  await updateDoc(doc(db, 'users', uid), { status })
}

export async function updateMemberProfile(
  uid: string,
  input: Partial<{
    nome: string
    dataEntrada: Date | null
    dataNivelamento: Date | null
    dataExaltacao: Date | null
    grauAtual: MasonicDegree | null
  }>,
) {
  await updateDoc(doc(db, 'users', uid), input)
}

export async function registerDegreeAdvancement(uid: string, grau: MasonicDegree, data: Date) {
  const field = grau === 'companheiro' ? 'dataNivelamento' : grau === 'mestre' ? 'dataExaltacao' : 'dataEntrada'
  await updateDoc(doc(db, 'users', uid), {
    grauAtual: grau,
    [field]: data,
    historicoGraus: arrayUnion({ grau, data }),
  })
}

// ---- Trabalhos ----

export async function createWork(input: {
  authorId: string
  authorName: string
  lodgeId: string
  titulo: string
  tema: string
  resumo: string
  dataAgendada: Date | null
}) {
  await addDoc(collection(db, 'works'), {
    ...input,
    status: 'agendado' satisfies WorkStatus,
    dataEntrega: null,
    dataApresentacao: null,
    arquivoUrl: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateWorkStatus(
  workId: string,
  status: WorkStatus,
  extra: Partial<{ dataEntrega: Date | Timestamp; dataApresentacao: Date | Timestamp; arquivoUrl: string }> = {},
) {
  await updateDoc(doc(db, 'works', workId), { status, ...extra, updatedAt: serverTimestamp() })
}

// ---- Fórum ----

export async function createForumThread(lodgeId: string, titulo: string, authorId: string, authorName: string) {
  await addDoc(collection(db, 'lodges', lodgeId, 'forumThreads'), {
    lodgeId,
    titulo,
    authorId,
    authorName,
    createdAt: serverTimestamp(),
    lastReplyAt: serverTimestamp(),
    repliesCount: 0,
  })
}

export async function createForumPost(lodgeId: string, threadId: string, authorId: string, authorName: string, conteudo: string) {
  await addDoc(collection(db, 'lodges', lodgeId, 'forumThreads', threadId, 'posts'), {
    authorId,
    authorName,
    conteudo,
    createdAt: serverTimestamp(),
  })
  await updateDoc(doc(db, 'lodges', lodgeId, 'forumThreads', threadId), {
    lastReplyAt: serverTimestamp(),
    repliesCount: increment(1),
  })
}

// ---- Agenda ----

export async function createAgendaEvent(input: {
  lodgeId: string
  titulo: string
  descricao: string
  tipo: AgendaEventType
  data: Date
  createdBy: string
}) {
  await addDoc(collection(db, 'lodges', input.lodgeId, 'events'), {
    ...input,
    createdAt: serverTimestamp(),
  })
}

// ---- Árvore genealógica (parentes maçons, inclusive inativos/falecidos) ----

export async function addRelative(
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
  await addDoc(collection(db, 'users', ownerUid, 'relatives'), {
    ownerUid,
    ...input,
    createdAt: serverTimestamp(),
  })
}

export async function updateRelative(ownerUid: string, relativeId: string, input: Partial<Omit<FamilyRelative, 'id' | 'ownerUid' | 'createdAt'>>) {
  await updateDoc(doc(db, 'users', ownerUid, 'relatives', relativeId), input)
}

export async function deleteRelative(ownerUid: string, relativeId: string) {
  await deleteDoc(doc(db, 'users', ownerUid, 'relatives', relativeId))
}

// ---- Rede "Contrate um Irmão" ----

export async function upsertServiceListing(
  uid: string,
  input: {
    nome: string
    fotoUrl: string | null
    lodgeId: string | null
    categoria: string
    titulo: string
    descricao: string
    contato: string
    ativo: boolean
  },
) {
  await setDoc(
    doc(db, 'services', uid),
    { uid, ...input, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
    { merge: true },
  )
}

export async function deleteServiceListing(uid: string) {
  await deleteDoc(doc(db, 'services', uid))
}

// ---- Obras de caridade ----

export async function createCharityAction(input: {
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
  await addDoc(collection(db, 'charityActions'), {
    ...input,
    createdAt: serverTimestamp(),
  })
}

export async function deleteCharityAction(actionId: string) {
  await deleteDoc(doc(db, 'charityActions', actionId))
}

// ---- Configuração global ----

export async function updateGlobalConfig(input: Partial<Omit<GlobalConfig, 'updatedAt'>>) {
  await setDoc(
    doc(db, 'config', 'global'),
    { ...input, updatedAt: serverTimestamp() },
    { merge: true },
  )
}
