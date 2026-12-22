import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  useEndInterviewMutation,
  useSessionQuery,
  useStartInterviewMutation,
} from '../api/hooks'
import { interviewSocket } from '../api/socket'
import { SkillMap } from '../features/skillmap/SkillMap'
import { SpeakerBadge } from '../features/persona/SpeakerBadge'
import { TranscriptPanel } from '../features/transcript/TranscriptPanel'
import { PushToTalk } from '../features/voice/PushToTalk'
import { Button } from '../components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { SessionStatus } from '../types/api'

export function InterviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()

  const { data: session, isLoading } = useSessionQuery(sessionId)
  const startInterview = useStartInterviewMutation()
  const endInterview = useEndInterviewMutation()

  useEffect(() => {
    if (!sessionId) return
    interviewSocket.connect(sessionId)
    return () => interviewSocket.disconnect(sessionId)
  }, [sessionId])

  if (!sessionId) {
    return <p>Missing session.</p>
  }

  const id = sessionId

  if (isLoading) {
    return <p>Loading session…</p>
  }

  async function handleStart() {
    await startInterview.mutateAsync(id)
  }

  async function handleEnd() {
    await endInterview.mutateAsync(id)
    navigate(`/report/${id}`)
  }

  return (
    <div className="interview-layout">
      <div className="interview-main">
        <SkillMap sessionId={id} />
        <Card>
          <CardHeader>
            <CardTitle>Live transcript</CardTitle>
          </CardHeader>
          <CardContent>
            <TranscriptPanel sessionId={id} />
          </CardContent>
        </Card>
      </div>
      <aside className="interview-aside">
        <SpeakerBadge sessionId={id} />
        <p className="muted">
          {session?.role} · {session?.status}
        </p>
        <PushToTalk sessionId={id} />
        {session?.status === SessionStatus.Setup ? (
          <Button onClick={handleStart} disabled={startInterview.isPending}>
            {startInterview.isPending ? 'Starting…' : 'Begin interview'}
          </Button>
        ) : (
          <Button onClick={handleEnd} disabled={endInterview.isPending}>
            {endInterview.isPending ? 'Ending…' : 'End & view report'}
          </Button>
        )}
      </aside>
    </div>
  )
}
