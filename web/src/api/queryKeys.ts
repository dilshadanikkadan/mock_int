export const queryKeys = {
  models: {
    all: ['models'] as const,
  },
  skills: {
    all: ['skills'] as const,
  },
  sessions: {
    all: ['sessions'] as const,
    lists: () => [...queryKeys.sessions.all, 'list'] as const,
    list: (status?: string) =>
      [...queryKeys.sessions.lists(), { status }] as const,
    details: () => [...queryKeys.sessions.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.sessions.details(), id] as const,
  },
  reports: {
    all: ['reports'] as const,
    detail: (sessionId: string) =>
      [...queryKeys.reports.all, sessionId] as const,
  },
  progress: {
    all: ['progress'] as const,
    history: () => [...queryKeys.progress.all, 'history'] as const,
  },
} as const

export type SessionListFilters = { status?: string }