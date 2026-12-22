import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../queryKeys'
import { createSession, endInterview, startInterview } from '../rest'
import type { Session, SessionSummary, SetupPayload } from '../types'
import { useApiQuery } from './useApiQuery'

export function useSessionsQuery(status?: string) {
  return useApiQuery<SessionSummary[]>({
    url: '/sessions',
    params: status ? { status } : undefined,
    queryKey: queryKeys.sessions.list(status),
  })
}

export function useSessionQuery(sessionId: string | undefined) {
  return useApiQuery<Session>({
    url: `/sessions/${encodeURIComponent(sessionId ?? '')}`,
    queryKey: queryKeys.sessions.detail(sessionId ?? ''),
    queryOptions: {
      enabled: Boolean(sessionId),
    },
  })
}

export function useCreateSessionMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SetupPayload) => createSession(payload),
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.lists() })
      queryClient.setQueryData(queryKeys.sessions.detail(session.id), session)
    },
  })
}

export function useStartInterviewMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (sessionId: string) => startInterview(sessionId),
    onSuccess: (session) => {
      queryClient.setQueryData(queryKeys.sessions.detail(session.id), session)
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.lists() })
    },
  })
}

export function useEndInterviewMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (sessionId: string) => endInterview(sessionId),
    onSuccess: (session) => {
      queryClient.setQueryData(queryKeys.sessions.detail(session.id), session)
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.lists() })
      queryClient.invalidateQueries({
        queryKey: queryKeys.reports.detail(session.id),
      })
      queryClient.invalidateQueries({
        queryKey: queryKeys.progress.history(),
      })
    },
  })
}
