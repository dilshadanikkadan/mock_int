export const SessionStatus = {
  Setup: 'setup',
  Active: 'active',
  Completed: 'completed',
} as const

export type SessionStatus =
  (typeof SessionStatus)[keyof typeof SessionStatus]

export const InterviewType = {
  Skill: 'skill',
  Job: 'job',
} as const

export type InterviewType =
  (typeof InterviewType)[keyof typeof InterviewType]

export type SessionSummary = {
  id: string
  role: string
  createdAt: string
  status: SessionStatus
}

export type Session = SessionSummary & {
  id: string
  role: string
  interviewType: InterviewType
  createdAt: string
  status: SessionStatus
  skillId?: string | null
  level?: string | null
  durationMinutes?: number | null
  reusedExisting?: boolean
}

export type SetupPayload = {
  interviewType: InterviewType
  skillId?: string
  level?: string
  durationMinutes?: number
}