import { queryKeys } from '../queryKeys'
import type { ModelStatus } from '../types'
import { useApiQuery } from './useApiQuery'

export function useModelsQuery() {
  return useApiQuery<ModelStatus[]>({
    url: '/models',
    queryKey: queryKeys.models.all,
    queryOptions: {
      staleTime: 60_000,
    },
  })
}
