export type SttUpdate = { text: string; metrics: string }

type Handlers = {
  onReady?: () => void
  onUpdate?: (update: SttUpdate) => void
  onFinal?: (update: SttUpdate) => void
  onError?: (message: string) => void
}

function wsBaseUrl(): string {
  const env = import.meta.env.VITE_WS_URL
  if (env) return env.replace(/\/ws\/?$/, '/ws/stt')
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${window.location.host}/ws/stt`
}

export class ChunkedSttSocket {
  private socket: WebSocket | null = null

  connect(handlers: Handlers): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = new WebSocket(wsBaseUrl())
      this.socket.binaryType = 'arraybuffer'

      this.socket.addEventListener('open', () => resolve())
      this.socket.addEventListener('error', () => {
        handlers.onError?.('WebSocket failed — is the API running?')
        reject(new Error('WebSocket failed'))
      })

      this.socket.addEventListener('message', (event) => {
        const msg = JSON.parse(event.data as string) as {
          type: string
          payload?: SttUpdate & { message?: string }
        }
        if (msg.type === 'stt:ready') handlers.onReady?.()
        if (msg.type === 'stt:update' && msg.payload) {
          handlers.onUpdate?.(msg.payload)
        }
        if (msg.type === 'stt:final' && msg.payload) {
          handlers.onFinal?.(msg.payload)
        }
        if (msg.type === 'stt:error') {
          handlers.onError?.(msg.payload?.message ?? 'STT error')
        }
      })
    })
  }

  start(prompt?: string) {
    this.send({ type: 'stt:start', payload: { prompt: prompt ?? '' } })
  }

  sendAudio(packet: ArrayBuffer) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(packet)
    }
  }

  stop() {
    this.send({ type: 'stt:stop' })
  }

  close() {
    this.socket?.close()
    this.socket = null
  }

  private send(data: unknown) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(data))
    }
  }
}