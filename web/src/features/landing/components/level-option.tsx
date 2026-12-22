import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { InterviewLevel } from '../interview-level'
import { LevelBars } from './level-bars'

type LevelOptionProps = {
  value: InterviewLevel
  label: string
  filledBars: number
  isSelected: boolean
  onSelect: (value: InterviewLevel) => void
}

/** Single selectable interview difficulty card. */
export function LevelOption({
  value,
  label,
  filledBars,
  isSelected,
  onSelect,
}: LevelOptionProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      aria-pressed={isSelected}
      className={cn(
        'relative flex h-12 items-center justify-center gap-2 rounded-xl border bg-white px-4 text-sm font-semibold transition-all',
        isSelected
          ? 'border-brand bg-brand-soft text-brand shadow-[0_0_0_1px_var(--brand)]'
          : 'border-border text-heading hover:border-brand/40 hover:bg-brand-soft/50',
      )}
    >
      <LevelBars filledBars={filledBars} isActive={isSelected} />
      <span>{label}</span>
      {isSelected ? (
        <span className="absolute top-1/2 right-3 flex size-4.5 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-brand-foreground">
          <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
        </span>
      ) : null}
    </button>
  )
}
