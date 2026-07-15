import {
  addDoc,
  arrayUnion,
  collection,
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
  GlobalConfig,
  MasonicDegree,
  Role,
  UserStatus,
  WorkStatus,
} from '@/types'

// ---- Lojas ----

export async function createLodge(input: { nome: string; numero: string; oriente: string; fundacao: Date | null }) {
  await addDoc(collection(db, 'lodges'), {
    nome: input.nome,
    numero: input.numero,
    oriente: input.oriente,
    fundacao: input.fundacao,
    venerableId: null,
    secretaryId: null,
    status: 'ativa',
    createdAt: serverTimestamp(),
  })
}

export async function updateLodge(
  lodgeId: string,
  input: Partial<{ nome: string; numero: string; oriente: string; venerableId: string | null; secretaryId: string | null; status: 'ativa' | 'inativa' }>,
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

// ---- Configuração global ----

export async function updateGlobalConfig(input: Partial<Omit<GlobalConfig, 'updatedAt'>>) {
  await setDoc(
    doc(db, 'config', 'global'),
    { ...input, updatedAt: serverTimestamp() },
    { merge: true },
  )
}
