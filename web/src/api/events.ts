import type { ReportScore } from './types'

export type ServerToClientEvents = {
  'transcript:delta': { sessionId: string; text: string; speaker: 'user' | 'ai' }
  'transcript:turn': {
    sessionId: string
    speaker: 'user' | 'ai'
    text: string
  }
  'skillmap:update': {
    sessionId: string
    nodes: Array<{ id: string; label: string; weight: number }>
    edges: Array<{ from: string; to: string }>
  }
  'persona:switch': { sessionId: string; personaId: string; label: string }
  'interview:ended': { sessionId: string }
  'score:preview': { sessionId: string; scores: ReportScore[] }
}

export type ClientToServerEvents = {
  'interview:join': { sessionId: string }
  'interview:leave': { sessionId: string }
  'voice:chunk': { sessionId: string; chunk: ArrayBuffer }
}

export type InterviewSocketEvent = {
  [K in keyof ServerToClientEvents]: {
    type: K
    payload: ServerToClientEvents[K]
  }
}[keyof ServerToClientEvents]