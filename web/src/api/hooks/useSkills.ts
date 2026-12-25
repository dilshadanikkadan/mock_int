import { queryKeys } from '../queryKeys'
import type { SkillCatalogEntry } from '../types'
import { useApiQuery } from './useApiQuery'

export function useSkillsQuery() {
  return useApiQuery<SkillCatalogEntry[]>({
    url: '/skills',
    queryKey: queryKeys.skills.all,
    queryOptions: {
      staleTime: 60_000,
    },
  })
}