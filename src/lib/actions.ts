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
} from 'firebase/firestore'
import { db } from '@/firebase'
import { demoStore } from '@/lib/demoStore'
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
  if (demoStore.isActive()) return demoStore.createGrandLodge(input)
  if (!db) return
  await addDoc(collection(db, 'grandLodges'), {
    ...input,
    createdAt: serverTimestamp(),
  })
}

export async function updateGrandLodge(
  grandLodgeId: string,
  input: Partial<{ nome: string; sigla: string; tipo: LodgeGender; sede: string }>,
) {
  if (demoStore.isActive()) return demoStore.updateGrandLodge(grandLodgeId, input)
  if (!db) return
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
  if (demoStore.isActive()) return demoStore.createLodge(input)
  if (!db) return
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
  if (demoStore.isActive()) return demoStore.updateLodge(lodgeId, input)
  if (!db) return
  await updateDoc(doc(db, 'lodges', lodgeId), input)
}

// ---- Membros ----

export async function assignMemberToLodge(uid: string, lodgeId: string | null) {
  if (demoStore.isActive()) return demoStore.assignMemberToLodge(uid, lodgeId)
  if (!db) return
  await updateDoc(doc(db, 'users', uid), { lodgeId })
}

export async function updateMemberRole(uid: string, role: Role) {
  if (demoStore.isActive()) return demoStore.updateMemberRole(uid, role)
  if (!db) return
  await updateDoc(doc(db, 'users', uid), { role })
}

export async function updateMemberStatus(uid: string, status: UserStatus) {
  if (demoStore.isActive()) return demoStore.updateMemberStatus(uid, status)
  if (!db) return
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
  if (demoStore.isActive()) return demoStore.updateMemberProfile(uid, input)
  if (!db) return
  await updateDoc(doc(db, 'users', uid), input)
}

export async function registerDegreeAdvancement(uid: string, grau: MasonicDegree, data: Date) {
  if (demoStore.isActive()) return demoStore.registerDegreeAdvancement(uid, grau, data)
  if (!db) return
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
  if (demoStore.isActive()) return demoStore.createWork(input)
  if (!db) return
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
  extra: Partial<{ dataEntrega: Date; dataApresentacao: Date; arquivoUrl: string }> = {},
) {
  if (demoStore.isActive()) return demoStore.updateWorkStatus(workId, status, extra)
  if (!db) return
  await updateDoc(doc(db, 'works', workId), { status, ...extra, updatedAt: serverTimestamp() })
}

// ---- Fórum ----

export async function createForumThread(lodgeId: string, titulo: string, authorId: string, authorName: string) {
  if (demoStore.isActive()) return demoStore.createForumThread(lodgeId, titulo, authorId, authorName)
  if (!db) return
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
  if (demoStore.isActive()) return demoStore.createForumPost(lodgeId, threadId, authorId, authorName, conteudo)
  if (!db) return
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
  if (demoStore.isActive()) return demoStore.createAgendaEvent(input)
  if (!db) return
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
  if (demoStore.isActive()) return demoStore.addRelative(ownerUid, input)
  if (!db) return
  await addDoc(collection(db, 'users', ownerUid, 'relatives'), {
    ownerUid,
    ...input,
    createdAt: serverTimestamp(),
  })
}

export async function updateRelative(ownerUid: string, relativeId: string, input: Partial<Omit<FamilyRelative, 'id' | 'ownerUid' | 'createdAt'>>) {
  if (demoStore.isActive()) return demoStore.updateRelative(ownerUid, relativeId, input)
  if (!db) return
  await updateDoc(doc(db, 'users', ownerUid, 'relatives', relativeId), input)
}

export async function deleteRelative(ownerUid: string, relativeId: string) {
  if (demoStore.isActive()) return demoStore.deleteRelative(ownerUid, relativeId)
  if (!db) return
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
  if (demoStore.isActive()) return demoStore.upsertServiceListing(uid, input)
  if (!db) return
  await setDoc(
    doc(db, 'services', uid),
    { uid, ...input, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
    { merge: true },
  )
}

export async function deleteServiceListing(uid: string) {
  if (demoStore.isActive()) return demoStore.deleteServiceListing(uid)
  if (!db) return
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
  if (demoStore.isActive()) return demoStore.createCharityAction(input)
  if (!db) return
  await addDoc(collection(db, 'charityActions'), {
    ...input,
    createdAt: serverTimestamp(),
  })
}

export async function deleteCharityAction(actionId: string) {
  if (demoStore.isActive()) return demoStore.deleteCharityAction(actionId)
  if (!db) return
  await deleteDoc(doc(db, 'charityActions', actionId))
}

// ---- Configuração global ----

export async function updateGlobalConfig(input: Partial<Omit<GlobalConfig, 'updatedAt'>>) {
  if (demoStore.isActive()) return demoStore.updateGlobalConfig(input)
  if (!db) return
  await setDoc(
    doc(db, 'config', 'global'),
    { ...input, updatedAt: serverTimestamp() },
    { merge: true },
  )
}
