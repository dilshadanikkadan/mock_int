import { useSkillsQuery } from '@/api/hooks'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { LANDING_COPY } from '../landing.constants'

type SkillPickerFieldProps = {
  value: string
  onChange: (skillId: string) => void
}

/** Picks a skill from the server curriculum catalog. */
export function SkillPickerField({ value, onChange }: SkillPickerFieldProps) {
  const { data: skills, isLoading, isError } = useSkillsQuery()

  if (isLoading) {
    return (
      <p className="text-caption text-muted-foreground">
        Loading skills…
      </p>
    )
  }

  if (isError || !skills?.length) {
    return (
      <p className="text-caption text-destructive" role="alert">
        Could not load skills. Check that the API is running.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <Label className="text-label">{LANDING_COPY.skillLabel}</Label>
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => {
          const isSelected = value === skill.id
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => onChange(skill.id)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
                isSelected
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-border bg-white text-muted-foreground hover:border-brand/40 hover:text-heading',
              )}
            >
              {skill.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}