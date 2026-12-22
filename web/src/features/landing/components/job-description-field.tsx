import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { LANDING_COPY } from '../landing.constants'
import { SampleAction } from './sample-action'

type JobDescriptionFieldProps = {
  value: string
  onChange: (value: string) => void
  onApplySample: () => void
}

/** Job-description textarea with a sample shortcut. */
export function JobDescriptionField({
  value,
  onChange,
  onApplySample,
}: JobDescriptionFieldProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="job-description" className="text-label">
          {LANDING_COPY.jobDescriptionLabel}
        </Label>
        <SampleAction onApplySample={onApplySample} />
      </div>
      <Textarea
        id="job-description"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={LANDING_COPY.jobDescriptionPlaceholder}
        rows={5}
        className="min-h-32 resize-none rounded-xl border-border bg-white px-3.5 py-3 text-body shadow-none placeholder:text-muted-foreground/80"
      />
    </div>
  )
}
