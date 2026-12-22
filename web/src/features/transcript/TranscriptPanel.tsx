import { useEffect, useState } from 'react'
import { interviewSocket } from '../../api/socket'

type Turn = { speaker: 'user' | 'ai'; text: string }

export function TranscriptPanel({ sessionId }: { sessionId: string }) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [partial, setPartial] = useState('')

  useEffect(() => {
    const offDelta = interviewSocket.on('transcript:delta', (p) => {
      if (p.sessionId !== sessionId) return
      setPartial((prev) => prev + p.text)
    })
    const offTurn = interviewSocket.on('transcript:turn', (p) => {
      if (p.sessionId !== sessionId) return
      setTurns((prev) => [...prev, { speaker: p.speaker, text: p.text }])
      setPartial('')
    })
    return () => {
      offDelta()
      offTurn()
    }
  }, [sessionId])

  return (
    <div className="transcript">
      {turns.map((t, i) => (
        <p key={i} data-speaker={t.speaker}>
          <strong>{t.speaker === 'user' ? 'You' : 'Interviewer'}:</strong>{' '}
          {t.text}
        </p>
      ))}
      {partial ? <p className="transcript-partial">{partial}</p> : null}
    </div>
  )
}