import { useEffect, useState } from 'react'
import { interviewSocket } from '../../api/socket'

export function SpeakerBadge({ sessionId }: { sessionId: string }) {
  const [label, setLabel] = useState('Default persona')

  useEffect(() => {
    return interviewSocket.on('persona:switch', (p) => {
      if (p.sessionId !== sessionId) return
      setLabel(p.label)
    })
  }, [sessionId])

  return <span className="persona-badge">Speaking: {label}</span>
}