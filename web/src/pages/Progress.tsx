import { Link } from 'react-router-dom'
import { useProgressHistoryQuery } from '../api/hooks'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card'

export function ProgressPage() {
  const { data, isLoading, isError, error } = useProgressHistoryQuery()

  return (
    <Card>
      <CardHeader>
        <CardTitle>History across sessions</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? <p>Loading history…</p> : null}
        {isError ? <p>{error.message}</p> : null}
        <ul className="history-list">
          {data?.map((entry) => (
            <li key={entry.sessionId}>
              <Link to={`/report/${entry.sessionId}`}>{entry.role}</Link>
              <span className="muted">
                {entry.completedAt} · avg {entry.averageScore.toFixed(1)}
              </span>
            </li>
          )) ?? (!isLoading && <li>No completed sessions yet.</li>)}
        </ul>
      </CardContent>
    </Card>
  )
}
