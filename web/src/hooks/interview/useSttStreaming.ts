import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ChunkedSttSocket,
  type SttUpdate,
} from '../../features/stt/chunkedSttSocket'
import {
  startPcmCapture,
  type PcmCapture,
} from '../../features/stt/pcmCapture'
import {
  SttStreamingStatus,
  canStartStt,
  canStopStt,
  isSttBusy,
  isSttListening,
  type SttStreamingSnapshot,
  type UseSttStreamingOptions,
  type UseSttStreamingReturn,
} from '../../types/interview'

type SttStatus = (typeof SttStreamingStatus)[keyof typeof SttStreamingStatus]
import { DEFAULT_STT_PROMPT, STT_IDLE_METRICS } from './constants'

function toSnapshot(update: SttUpdate): SttStreamingSnapshot {
  return { transcript: update.text, metrics: update.metrics }
}

function applySnapshot(
  update: SttUpdate,
  setTranscript: (t: string) => void,
  setMetrics: (m: string) => void,
  onTranscriptChange?: UseSttStreamingOptions['onTranscriptChange'],
) {
  const snapshot = toSnapshot(update)
  setTranscript(snapshot.transcript)
  setMetrics(snapshot.metrics)
  onTranscriptChange?.(snapshot)
}

export function useSttStreaming(
  options: UseSttStreamingOptions = {},
): UseSttStreamingReturn {
  const {
    prompt = DEFAULT_STT_PROMPT,
    idleMetrics = STT_IDLE_METRICS,
    onTranscriptChange,
    onComplete,
    onError,
  } = options

  const [transcript, setTranscript] = useState('')
  const [metrics, setMetrics] = useState(idleMetrics)
  const [status, setStatus] = useState<SttStatus>(SttStreamingStatus.Idle)
  const [error, setError] = useState<string | null>(null)

  const socketRef = useRef<ChunkedSttSocket | null>(null)
  const captureRef = useRef<PcmCapture | null>(null)
  const startingRef = useRef(false)
  const statusRef = useRef(status)
  statusRef.current = status

  const callbacksRef = useRef({ onTranscriptChange, onComplete, onError })
  callbacksRef.current = { onTranscriptChange, onComplete, onError }

  const teardownCapture = useCallback(() => {
    captureRef.current?.stop()
    captureRef.current = null
  }, [])

  const teardownSocket = useCallback(() => {
    socketRef.current?.close()
    socketRef.current = null
  }, [])

  const reset = useCallback(() => {
    teardownCapture()
    teardownSocket()
    startingRef.current = false
    setTranscript('')
    setMetrics(idleMetrics)
    setStatus(SttStreamingStatus.Idle)
    setError(null)
  }, [idleMetrics, teardownCapture, teardownSocket])

  const fail = useCallback(
    (message: string) => {
      teardownCapture()
      teardownSocket()
      startingRef.current = false
      setError(message)
      setStatus(SttStreamingStatus.Error)
      callbacksRef.current.onError?.(message)
    },
    [teardownCapture, teardownSocket],
  )

  const start = useCallback(async () => {
    const current = statusRef.current
    if (startingRef.current || !canStartStt(current)) {
      return
    }
    startingRef.current = true
    setError(null)
    setTranscript('')
    setMetrics('Connecting…')
    setStatus(SttStreamingStatus.Connecting)

    const socket = new ChunkedSttSocket()
    socketRef.current = socket

    try {
      await socket.connect({
        onReady: async () => {
          try {
            const capture = await startPcmCapture((packet) => {
              socket.sendAudio(packet)
            })
            captureRef.current = capture
            setStatus(SttStreamingStatus.Listening)
            setMetrics('Listening…')
          } catch {
            fail('Microphone access denied or unavailable.')
          } finally {
            startingRef.current = false
          }
        },
        onUpdate: (update) => {
          applySnapshot(
            update,
            setTranscript,
            setMetrics,
            callbacksRef.current.onTranscriptChange,
          )
        },
        onFinal: (update) => {
          applySnapshot(
            update,
            setTranscript,
            setMetrics,
            callbacksRef.current.onTranscriptChange,
          )
          teardownCapture()
          startingRef.current = false
          setStatus(SttStreamingStatus.Idle)
          callbacksRef.current.onComplete?.(toSnapshot(update))
        },
        onError: (message) => {
          fail(message)
        },
      })

      socket.start(prompt)
    } catch {
      fail('Could not connect to STT WebSocket.')
    }
  }, [fail, prompt, teardownCapture])

  const stop = useCallback(() => {
    if (!canStopStt(statusRef.current)) return
    setStatus(SttStreamingStatus.Stopping)
    teardownCapture()
    socketRef.current?.stop()
    startingRef.current = false
  }, [teardownCapture])

  useEffect(() => {
    return () => {
      teardownCapture()
      teardownSocket()
    }
  }, [teardownCapture, teardownSocket])

  return {
    transcript,
    metrics,
    status,
    error,
    isListening: isSttListening(status),
    isBusy: isSttBusy(status),
    start,
    stop,
    reset,
  }
}