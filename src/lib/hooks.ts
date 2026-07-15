import { useEffect, useState } from 'react'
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

export function useLodges() {
  return useCollectionQuery<Lodge>('lodges', [orderBy('nome')], [])
}

export function useLodge(lodgeId: string | null | undefined) {
  const [lodge, setLodge] = useState<Lodge | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!lodgeId) {
      setLodge(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const unsubscribe = onSnapshot(doc(db, 'lodges', lodgeId), (snap) => {
      setLodge(snap.exists() ? ({ id: snap.id, ...snap.data() } as Lodge) : null)
      setLoading(false)
    })
    return unsubscribe
  }, [lodgeId])

  return { lodge, loading }
}

export function useMembers(lodgeId?: string | null) {
  const constraints: QueryConstraint[] = lodgeId ? [where('lodgeId', '==', lodgeId), orderBy('nome')] : [orderBy('nome')]
  return useCollectionQuery<AppUser>('users', constraints, [lodgeId])
}

export function useMember(uid: string | null | undefined) {
  const [member, setMember] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) {
      setMember(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const unsubscribe = onSnapshot(doc(db, 'users', uid), (snap) => {
      setMember(snap.exists() ? (snap.data() as AppUser) : null)
      setLoading(false)
    })
    return unsubscribe
  }, [uid])

  return { member, loading }
}

interface WorksFilter {
  lodgeId?: string
  authorId?: string
}

export function useWorks(filter: WorksFilter = {}) {
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')]
  if (filter.lodgeId) constraints.unshift(where('lodgeId', '==', filter.lodgeId))
  if (filter.authorId) constraints.unshift(where('authorId', '==', filter.authorId))
  return useCollectionQuery<Work>('works', constraints, [filter.lodgeId, filter.authorId])
}

export function useForumThreads(lodgeId: string | null | undefined) {
  return useCollectionQuery<ForumThread>(
    lodgeId ? `lodges/${lodgeId}/forumThreads` : 'lodges/__none__/forumThreads',
    [orderBy('lastReplyAt', 'desc')],
    [lodgeId],
  )
}

export function useForumPosts(lodgeId: string | null | undefined, threadId: string | null | undefined) {
  return useCollectionQuery<ForumPost>(
    lodgeId && threadId ? `lodges/${lodgeId}/forumThreads/${threadId}/posts` : 'lodges/__none__/posts',
    [orderBy('createdAt', 'asc')],
    [lodgeId, threadId],
  )
}

export function useAgendaEvents(lodgeId: string | null | undefined) {
  return useCollectionQuery<AgendaEvent>(
    lodgeId ? `lodges/${lodgeId}/events` : 'lodges/__none__/events',
    [orderBy('data', 'asc')],
    [lodgeId],
  )
}

export function useGrandLodges() {
  return useCollectionQuery<GrandLodge>('grandLodges', [orderBy('nome')], [])
}

export function useGrandLodge(grandLodgeId: string | null | undefined) {
  const [grandLodge, setGrandLodge] = useState<GrandLodge | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!grandLodgeId) {
      setGrandLodge(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const unsubscribe = onSnapshot(doc(db, 'grandLodges', grandLodgeId), (snap) => {
      setGrandLodge(snap.exists() ? ({ id: snap.id, ...snap.data() } as GrandLodge) : null)
      setLoading(false)
    })
    return unsubscribe
  }, [grandLodgeId])

  return { grandLodge, loading }
}

export function useRelatives(uid: string | null | undefined) {
  return useCollectionQuery<FamilyRelative>(
    uid ? `users/${uid}/relatives` : 'users/__none__/relatives',
    [orderBy('createdAt', 'asc')],
    [uid],
  )
}

export function useServices() {
  return useCollectionQuery<ServiceListing>('services', [where('ativo', '==', true), orderBy('createdAt', 'desc')], [])
}

export function useMyService(uid: string | null | undefined) {
  const [service, setService] = useState<ServiceListing | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) {
      setService(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const unsubscribe = onSnapshot(doc(db, 'services', uid), (snap) => {
      setService(snap.exists() ? (snap.data() as ServiceListing) : null)
      setLoading(false)
    })
    return unsubscribe
  }, [uid])

  return { service, loading }
}

export function useCharityActions(lodgeId?: string | null) {
  const constraints: QueryConstraint[] = lodgeId ? [where('lodgeId', '==', lodgeId), orderBy('data', 'desc')] : [orderBy('data', 'desc')]
  return useCollectionQuery<CharityAction>('charityActions', constraints, [lodgeId])
}

export function useGlobalConfig() {
  const [config, setConfig] = useState<GlobalConfig | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'config', 'global'), (snap) => {
      setConfig(snap.exists() ? (snap.data() as GlobalConfig) : null)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  return { config, loading }
}
