import { Label } from '@/components/ui/label'
import type { InterviewLevel } from '../interview-level'
import { INTERVIEW_LEVEL_OPTIONS, LANDING_COPY } from '../landing.constants'
import { LevelOption } from './level-option'

type InterviewLevelPickerProps = {
  value: InterviewLevel
  onChange: (value: InterviewLevel) => void
}

/** Three-up difficulty selector for beginner, intermediate, and advanced. */
export function InterviewLevelPicker({
  value,
  onChange,
}: InterviewLevelPickerProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <Label className="text-label">{LANDING_COPY.interviewLevel}</Label>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {INTERVIEW_LEVEL_OPTIONS.map((option) => (
          <LevelOption
            key={option.value}
            value={option.value}
            label={option.label}
            filledBars={option.filledBars}
            isSelected={value === option.value}
            onSelect={onChange}
          />
        ))}
      </div>
    </div>
  )
}
