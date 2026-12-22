export type ReportScore = {
  skill: string
  score: number
  evidence: string[]
}

export type InterviewReport = {
  sessionId: string
  scores: ReportScore[]
  summary: string
}

export type ProgressEntry = {
  sessionId: string
  role: string
  completedAt: string
  averageScore: number
}