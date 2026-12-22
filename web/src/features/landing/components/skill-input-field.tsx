import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { LANDING_COPY, SUGGESTED_SKILLS } from '../landing.constants'
import { SampleAction } from './sample-action'

type SkillInputFieldProps = {
  value: string
  onChange: (value: string) => void
  onApplySample: () => void
}

/** Skill name field with quick-pick chips for skill-based interviews. */
export function SkillInputField({
  value,
  onChange,
  onApplySample,
}: SkillInputFieldProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="interview-skill" className="text-label">
          {LANDING_COPY.skillLabel}
        </Label>
        <SampleAction onApplySample={onApplySample} />
      </div>
      <Input
        id="interview-skill"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={LANDING_COPY.skillPlaceholder}
        className="h-12 rounded-xl border-border bg-white px-3.5 text-body shadow-none placeholder:text-muted-foreground/80"
      />
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_SKILLS.map((suggested) => {
          const isSelected =
            value.trim().toLowerCase() === suggested.toLowerCase()
          return (
            <button
              key={suggested}
              type="button"
              onClick={() => onChange(suggested)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                isSelected
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-border bg-white text-muted-foreground hover:border-brand/40 hover:text-heading',
              )}
            >
              {suggested}
            </button>
          )
        })}
      </div>
    </div>
  )
}
