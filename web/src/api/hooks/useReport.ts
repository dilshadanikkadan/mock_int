import { queryKeys } from '../queryKeys'
import type { InterviewReport } from '../types'
import { useApiQuery } from './useApiQuery'

export function useReportQuery(sessionId: string | undefined) {
  return useApiQuery<InterviewReport>({
    url: `/sessions/${encodeURIComponent(sessionId ?? '')}/report`,
    queryKey: queryKeys.reports.detail(sessionId ?? ''),
    queryOptions: {
      enabled: Boolean(sessionId),
    },
  })
}
