import { useModelsQuery } from '../api/hooks'
import { Button } from '../components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { useSttStreaming } from '../hooks/interview'

export function SttTestPage() {
  const { data: models } = useModelsQuery()
  const whisper = models?.find((m) => m.id === 'whisper')

  const {
    transcript,
    metrics,
    error,
    isListening,
    isBusy,
    start,
    stop,
  } = useSttStreaming()

  return (
    <div className="page-stack">
      <Card>
        <CardHeader>
          <CardTitle>Chunked STT test (streaming)</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="muted">
            Pause-based chunks with overlap — backend <code>faster-whisper</code>{' '}
            on <code>/ws/stt</code>. State is driven by{' '}
            <code>useSttStreaming</code>.
          </p>
          <p>
            Whisper:{' '}
            {whisper?.installed ? (
              <span>loaded</span>
            ) : (
              <span className="stt-warn">
                not ready — run <code>pip install -e &quot;.[stt]&quot;</code>
              </span>
            )}
          </p>
          {error ? <p className="stt-error">{error}</p> : null}
          <div className="stt-actions">
            {!isBusy ? (
              <Button onClick={() => void start()}>Start recording</Button>
            ) : (
              <Button onClick={stop} disabled={!isListening && isBusy}>
                {isListening ? 'Stop' : 'Stopping…'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transcript</CardTitle>
        </CardHeader>
        <CardContent>
          <textarea
            className="stt-transcript"
            readOnly
            rows={10}
            value={transcript}
            placeholder="Speech will appear in chunks while you talk…"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Timings</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="stt-metrics">{metrics}</pre>
        </CardContent>
      </Card>
    </div>
  )
}
