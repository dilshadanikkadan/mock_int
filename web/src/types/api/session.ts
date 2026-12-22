export const SessionStatus = {
  Setup: 'setup',
  Active: 'active',
  Completed: 'completed',
} as const

export type SessionStatus =
  (typeof SessionStatus)[keyof typeof SessionStatus]

export type SessionSummary = {
  id: string
  role: string
  createdAt: string
  status: SessionStatus
}

export type SetupPayload = {
  role: string
  jobDescription: string
}

export type Session = SessionSummary & {
  jobDescription: string
}