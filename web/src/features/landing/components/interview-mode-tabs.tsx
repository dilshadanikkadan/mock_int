import { Briefcase, Code2 } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { InterviewMode, isInterviewMode } from '../interview-mode'
import { INTERVIEW_MODE_OPTIONS } from '../landing.constants'

type InterviewModeTabsProps = {
  value: InterviewMode
  onChange: (value: InterviewMode) => void
}

/** Pill switch between job-description and skill-based setup. */
export function InterviewModeTabs({ value, onChange }: InterviewModeTabsProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(nextValue) => {
        if (isInterviewMode(nextValue)) {
          onChange(nextValue)
        }
      }}
      className="w-full"
    >
      <TabsList className="mx-auto grid w-full max-w-lg grid-cols-2 rounded-full border border-border bg-white p-1 shadow-xs group-data-horizontal/tabs:h-12">
        {INTERVIEW_MODE_OPTIONS.map((option) => {
          const isActive = option.value === value
          return (
            <TabsTrigger
              key={option.value}
              value={option.value}
              className={cn(
                'h-full rounded-full border-0 px-4 text-sm font-semibold transition-all',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-brand hover:bg-primary hover:text-primary-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground'
                  : 'bg-transparent text-heading hover:bg-brand-soft/60 hover:text-brand',
              )}
            >
              <ModeIcon mode={option.value} />
              {option.label}
            </TabsTrigger>
          )
        })}
      </TabsList>
    </Tabs>
  )
}

function ModeIcon({ mode }: { mode: InterviewMode }) {
  switch (mode) {
    case InterviewMode.JobDescription:
      return <Briefcase className="size-4" aria-hidden="true" />
    case InterviewMode.SkillBased:
      return <Code2 className="size-4" aria-hidden="true" />
    default: {
      const exhaustiveMode: never = mode
      throw new Error(`Unsupported interview mode: ${exhaustiveMode}`)
    }
  }
}
