import { useRef, useState } from 'react'
import { interviewSocket } from '../../api/socket'
import { Button } from '../../components/ui/button'
import { createVoiceRecorder } from './recorder'

export function PushToTalk({ sessionId }: { sessionId: string }) {
  const [recording, setRecording] = useState(false)
  const recorderRef = useRef(createVoiceRecorder())

  async function handlePointerDown() {
    if (!recorderRef.current.isSupported()) return
    await recorderRef.current.start()
    setRecording(true)
  }

  async function handlePointerUp() {
    if (!recording) return
    setRecording(false)
    const blob = await recorderRef.current.stop()
    if (!blob) return
    const buffer = await blob.arrayBuffer()
    interviewSocket.send('voice:chunk', { sessionId, chunk: buffer })
  }

  return (
    <Button
      variant={recording ? 'default' : 'ghost'}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {recording ? 'Listening…' : 'Hold to talk'}
    </Button>
  )
}