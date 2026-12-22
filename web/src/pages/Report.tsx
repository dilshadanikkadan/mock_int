import { Link, useParams } from 'react-router-dom'
import { useReportQuery } from '../api/hooks'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card'

export function ReportPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const { data: report, isLoading, isError, error } = useReportQuery(sessionId)

  if (!sessionId) {
    return <p>Missing session.</p>
  }

  if (isLoading) {
    return <p>Loading report…</p>
  }

  if (isError) {
    return <p>{error.message}</p>
  }

  return (
    <div className="page-stack">
      <Card>
        <CardHeader>
          <CardTitle>Scores & evidence</CardTitle>
        </CardHeader>
        <CardContent>
          <p>{report?.summary}</p>
          <ul className="score-list">
            {report?.scores.map((s) => (
              <li key={s.skill}>
                <strong>
                  {s.skill}: {s.score}/10
                </strong>
                <ul>
                  {s.evidence.map((quote, i) => (
                    <li key={i} className="evidence">
                      “{quote}”
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Link to="/progress">View progress across sessions →</Link>
    </div>
  )
}
