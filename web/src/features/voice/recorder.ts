export type VoiceRecorder = {
  start: () => Promise<void>
  stop: () => Promise<Blob | null>
  isSupported: () => boolean
}

export function createVoiceRecorder(
  onChunk?: (chunk: Blob) => void,
): VoiceRecorder {
  let mediaRecorder: MediaRecorder | null = null
  let chunks: BlobPart[] = []

  return {
    isSupported: () =>
      typeof window !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia),

    async start() {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunks = []
      mediaRecorder = new MediaRecorder(stream)
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
          onChunk?.(e.data)
        }
      }
      mediaRecorder.start(250)
    },

    async stop() {
      return new Promise((resolve) => {
        if (!mediaRecorder) {
          resolve(null)
          return
        }
        mediaRecorder.onstop = () => {
          mediaRecorder?.stream.getTracks().forEach((t) => t.stop())
          resolve(new Blob(chunks, { type: 'audio/webm' }))
        }
        mediaRecorder.stop()
      })
    },
  }
}