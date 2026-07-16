import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  where,
  type QueryConstraint,
} from 'firebase/firestore'
import { db } from '@/firebase'
import { EMPTY_ARRAY, demoStore } from '@/lib/demoStore'
import type {
  AgendaEvent,
  AppUser,
  CharityAction,
  FamilyRelative,
  ForumPost,
  ForumThread,
  GlobalConfig,
  GrandLodge,
  Lodge,
  ServiceListing,
  Work,
} from '@/types'

function useCollectionQuery<T>(path: string, constraints: QueryConstraint[], deps: unknown[]) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!db || demoStore.isActive()) {
      setLoading(false)
      return
    }
    setLoading(true)
    const q = query(collection(db, path), ...constraints)
    const unsubscribe = onSnapshot(q, (snap) => {
      setData(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T))
      setLoading(false)
    })
    return unsubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, loading }
}

function useDocQuery<T>(path: string[] | null): { data: T | null; loading: boolean } {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!path || !db || demoStore.isActive()) {
      setData(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const unsubscribe = onSnapshot(doc(db, path[0], ...path.slice(1)), (snap) => {
      setData(snap.exists() ? ({ id: snap.id, ...snap.data() } as T) : null)
      setLoading(false)
    })
    return unsubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, path ?? [])

  return { data, loading }
}

export function useLodges() {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getLodges)
  const real = useCollectionQuery<Lodge>('lodges', [orderBy('nome')], [])
  return demoMode ? { data: demoData, loading: false } : real
}

export function useLodge(lodgeId: string | null | undefined) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getLodges)
  const real = useDocQuery<Lodge>(lodgeId ? ['lodges', lodgeId] : null)
  if (demoMode) return { lodge: demoData.find((l) => l.id === lodgeId) ?? null, loading: false }
  return { lodge: real.data, loading: real.loading }
}

export function useMembers(lodgeId?: string | null) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getUsers)
  const constraints: QueryConstraint[] = lodgeId ? [where('lodgeId', '==', lodgeId), orderBy('nome')] : [orderBy('nome')]
  const real = useCollectionQuery<AppUser>('users', constraints, [lodgeId])
  if (demoMode) {
    const data = lodgeId ? demoData.filter((u) => u.lodgeId === lodgeId) : demoData
    return { data, loading: false }
  }
  return real
}

export function useMember(uid: string | null | undefined) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getUsers)
  const real = useDocQuery<AppUser>(uid ? ['users', uid] : null)
  if (demoMode) return { member: demoData.find((u) => u.uid === uid) ?? null, loading: false }
  return { member: real.data, loading: real.loading }
}

interface WorksFilter {
  lodgeId?: string
  authorId?: string
}

export function useWorks(filter: WorksFilter = {}) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getWorks)
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')]
  if (filter.lodgeId) constraints.unshift(where('lodgeId', '==', filter.lodgeId))
  if (filter.authorId) constraints.unshift(where('authorId', '==', filter.authorId))
  const real = useCollectionQuery<Work>('works', constraints, [filter.lodgeId, filter.authorId])
  if (demoMode) {
    let data = demoData
    if (filter.lodgeId) data = data.filter((w) => w.lodgeId === filter.lodgeId)
    if (filter.authorId) data = data.filter((w) => w.authorId === filter.authorId)
    return { data, loading: false }
  }
  return real
}

export function useForumThreads(lodgeId: string | null | undefined) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, () => (lodgeId ? demoStore.getForumThreads(lodgeId) : EMPTY_ARRAY))
  const real = useCollectionQuery<ForumThread>(
    lodgeId ? `lodges/${lodgeId}/forumThreads` : 'lodges/__none__/forumThreads',
    [orderBy('lastReplyAt', 'desc')],
    [lodgeId],
  )
  return demoMode ? { data: demoData, loading: false } : real
}

export function useForumPosts(lodgeId: string | null | undefined, threadId: string | null | undefined) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, () => (lodgeId && threadId ? demoStore.getForumPosts(lodgeId, threadId) : EMPTY_ARRAY))
  const real = useCollectionQuery<ForumPost>(
    lodgeId && threadId ? `lodges/${lodgeId}/forumThreads/${threadId}/posts` : 'lodges/__none__/posts',
    [orderBy('createdAt', 'asc')],
    [lodgeId, threadId],
  )
  return demoMode ? { data: demoData, loading: false } : real
}

export function useAgendaEvents(lodgeId: string | null | undefined) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, () => (lodgeId ? demoStore.getAgendaEvents(lodgeId) : EMPTY_ARRAY))
  const real = useCollectionQuery<AgendaEvent>(
    lodgeId ? `lodges/${lodgeId}/events` : 'lodges/__none__/events',
    [orderBy('data', 'asc')],
    [lodgeId],
  )
  return demoMode ? { data: demoData, loading: false } : real
}

export function useGrandLodges() {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getGrandLodges)
  const real = useCollectionQuery<GrandLodge>('grandLodges', [orderBy('nome')], [])
  return demoMode ? { data: demoData, loading: false } : real
}

export function useGrandLodge(grandLodgeId: string | null | undefined) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getGrandLodges)
  const real = useDocQuery<GrandLodge>(grandLodgeId ? ['grandLodges', grandLodgeId] : null)
  if (demoMode) return { grandLodge: demoData.find((gl) => gl.id === grandLodgeId) ?? null, loading: false }
  return { grandLodge: real.data, loading: real.loading }
}

export function useRelatives(uid: string | null | undefined) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, () => (uid ? demoStore.getRelatives(uid) : EMPTY_ARRAY))
  const real = useCollectionQuery<FamilyRelative>(
    uid ? `users/${uid}/relatives` : 'users/__none__/relatives',
    [orderBy('createdAt', 'asc')],
    [uid],
  )
  return demoMode ? { data: demoData, loading: false } : real
}

export function useServices() {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getServices)
  const real = useCollectionQuery<ServiceListing>('services', [where('ativo', '==', true), orderBy('createdAt', 'desc')], [])
  if (demoMode) return { data: demoData.filter((s) => s.ativo), loading: false }
  return real
}

export function useMyService(uid: string | null | undefined) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getServices)
  const real = useDocQuery<ServiceListing>(uid ? ['services', uid] : null)
  if (demoMode) return { service: demoData.find((s) => s.uid === uid) ?? null, loading: false }
  return { service: real.data, loading: real.loading }
}

export function useCharityActions(lodgeId?: string | null) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getCharityActions)
  const constraints: QueryConstraint[] = lodgeId ? [where('lodgeId', '==', lodgeId), orderBy('data', 'desc')] : [orderBy('data', 'desc')]
  const real = useCollectionQuery<CharityAction>('charityActions', constraints, [lodgeId])
  if (demoMode) {
    const data = lodgeId ? demoData.filter((a) => a.lodgeId === lodgeId) : demoData
    return { data, loading: false }
  }
  return real
}

export function useGlobalConfig() {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoData = useSyncExternalStore(demoStore.subscribe, demoStore.getConfig)
  const [config, setConfig] = useState<GlobalConfig | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!db || demoStore.isActive()) {
      setLoading(false)
      return
    }
    const unsubscribe = onSnapshot(doc(db, 'config', 'global'), (snap) => {
      setConfig(snap.exists() ? (snap.data() as GlobalConfig) : null)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  return demoMode ? { config: demoData, loading: false } : { config, loading }
}
