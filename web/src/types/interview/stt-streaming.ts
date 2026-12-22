export const SttStreamingStatus = {
  Idle: 'idle',
  Connecting: 'connecting',
  Listening: 'listening',
  Stopping: 'stopping',
  Error: 'error',
} as const

export type SttStreamingStatus =
  (typeof SttStreamingStatus)[keyof typeof SttStreamingStatus]

export type SttStreamingSnapshot = {
  transcript: string
  metrics: string
}

export type UseSttStreamingOptions = {
  /** Whisper `initial_prompt` — improves domain vocabulary. */
  prompt?: string
  /** Metrics line while hook is idle (before first `start`). */
  idleMetrics?: string
  /** Called on each partial/final chunk from the server. */
  onTranscriptChange?: (snapshot: SttStreamingSnapshot) => void
  /** Called once when recording stops and the server sends `stt:final`. */
  onComplete?: (snapshot: SttStreamingSnapshot) => void
  /** Called on mic permission, WebSocket, or STT backend errors. */
  onError?: (message: string) => void
}

export type UseSttStreamingReturn = SttStreamingSnapshot & {
  status: SttStreamingStatus
  error: string | null
  isListening: boolean
  isBusy: boolean
  start: () => Promise<void>
  stop: () => void
  reset: () => void
}

const BUSY_STATUSES: ReadonlySet<SttStreamingStatus> = new Set([
  SttStreamingStatus.Connecting,
  SttStreamingStatus.Listening,
  SttStreamingStatus.Stopping,
])

export function isSttListening(status: SttStreamingStatus): boolean {
  return status === SttStreamingStatus.Listening
}

export function isSttBusy(status: SttStreamingStatus): boolean {
  return BUSY_STATUSES.has(status)
}

export function canStartStt(status: SttStreamingStatus): boolean {
  return status === SttStreamingStatus.Idle || status === SttStreamingStatus.Error
}

export function canStopStt(status: SttStreamingStatus): boolean {
  return (
    status === SttStreamingStatus.Connecting ||
    status === SttStreamingStatus.Listening
  )
}