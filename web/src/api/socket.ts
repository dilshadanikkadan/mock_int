import type { ClientToServerEvents, ServerToClientEvents } from './events'

type EventHandler<T> = (payload: T) => void

const wsBase =
  import.meta.env.VITE_WS_URL ??
  `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws`

export class InterviewSocket {
  private socket: WebSocket | null = null
  private listeners = new Map<
    keyof ServerToClientEvents,
    Set<EventHandler<unknown>>
  >()

  connect(sessionId: string) {
    if (this.socket?.readyState === WebSocket.OPEN) return

    this.socket = new WebSocket(`${wsBase}?sessionId=${sessionId}`)

    this.socket.addEventListener('message', (event) => {
      try {
        const parsed = JSON.parse(event.data as string) as {
          type: keyof ServerToClientEvents
          payload: unknown
        }
        const handlers = this.listeners.get(parsed.type)
        if (handlers) {
          for (const handler of handlers) {
            handler(parsed.payload)
          }
        }
      } catch {
        // ignore malformed frames
      }
    })

    this.send('interview:join', { sessionId })
  }

  disconnect(sessionId: string) {
    if (this.socket) {
      this.send('interview:leave', { sessionId })
      this.socket.close()
      this.socket = null
    }
  }

  on<K extends keyof ServerToClientEvents>(
    event: K,
    handler: EventHandler<ServerToClientEvents[K]>,
  ) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(handler as EventHandler<unknown>)
    return () => {
      this.listeners.get(event)?.delete(handler as EventHandler<unknown>)
    }
  }

  send<K extends keyof ClientToServerEvents>(
    event: K,
    payload: ClientToServerEvents[K],
  ) {
    if (this.socket?.readyState !== WebSocket.OPEN) return
    this.socket.send(JSON.stringify({ type: event, payload }))
  }
}

export const interviewSocket = new InterviewSocket()