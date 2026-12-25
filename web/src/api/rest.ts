import { executeRequest } from './hooks/useApiQuery'
import type {
  InterviewReport,
  ModelStatus,
  ProgressEntry,
  Session,
  SessionSummary,
  SetupPayload,
  SkillCatalogEntry,
} from './types'

export const fetchSkills = async (): Promise<SkillCatalogEntry[]> => {
  return executeRequest<SkillCatalogEntry[]>({
    url: '/skills',
    method: 'GET',
  })
}

export const fetchModels = async (): Promise<ModelStatus[]> => {
  return executeRequest<ModelStatus[]>({
    url: '/models',
    method: 'GET',
  })
}

export const fetchSessions = async (
  status?: string,
): Promise<SessionSummary[]> => {
  return executeRequest<SessionSummary[]>({
    url: '/sessions',
    method: 'GET',
    params: status ? { status } : undefined,
  })
}

export const fetchSession = async (sessionId: string): Promise<Session> => {
  return executeRequest<Session>({
    url: `/sessions/${encodeURIComponent(sessionId)}`,
    method: 'GET',
  })
}

export const createSession = async (
  payload: SetupPayload,
): Promise<Session> => {
  return executeRequest<Session>({
    url: '/sessions',
    method: 'POST',
    body: { ...payload },
  })
}

export const startInterview = async (sessionId: string): Promise<Session> => {
  return executeRequest<Session>({
    url: `/sessions/${encodeURIComponent(sessionId)}/start`,
    method: 'POST',
  })
}

export const endInterview = async (sessionId: string): Promise<Session> => {
  return executeRequest<Session>({
    url: `/sessions/${encodeURIComponent(sessionId)}/end`,
    method: 'POST',
  })
}

export const fetchReport = async (
  sessionId: string,
): Promise<InterviewReport> => {
  return executeRequest<InterviewReport>({
    url: `/sessions/${encodeURIComponent(sessionId)}/report`,
    method: 'GET',
  })
}

export const fetchProgressHistory = async (): Promise<ProgressEntry[]> => {
  return executeRequest<ProgressEntry[]>({
    url: '/progress',
    method: 'GET',
  })
}
