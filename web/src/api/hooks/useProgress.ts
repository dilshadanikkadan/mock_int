import { queryKeys } from '../queryKeys'
import type { ProgressEntry } from '../types'
import { useApiQuery } from './useApiQuery'

export function useProgressHistoryQuery() {
  return useApiQuery<ProgressEntry[]>({
    url: '/progress',
    queryKey: queryKeys.progress.history(),
  })
}
