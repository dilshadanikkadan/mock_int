import type { FormEvent } from 'react'
import { InterviewMode } from '../interview-mode'
import { LANDING_COPY } from '../landing.constants'
import { useLandingForm } from '../hooks/use-landing-form'
import { InterviewLevelPicker } from './interview-level-picker'
import { InterviewModeTabs } from './interview-mode-tabs'
import { SkillPickerField } from './skill-picker-field'
import { StartInterviewButton } from './start-interview-button'

export function InterviewSetupCard() {
  const form = useLandingForm()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void form.startInterview()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="shadow-card w-full rounded-[1.75rem] border border-white/80 bg-white/95 p-5 backdrop-blur-sm sm:p-7"
    >
      <div className="flex flex-col gap-5">
        <InterviewModeTabs value={form.mode} onChange={form.setMode} />
        <ModeFields form={form} />
        {form.mode === InterviewMode.SkillInterview ? (
          <InterviewLevelPicker value={form.level} onChange={form.setLevel} />
        ) : null}
        {form.submitError ? (
          <p className="text-caption text-destructive" role="alert">
            {form.submitError}
          </p>
        ) : null}
        <StartInterviewButton
          isDisabled={!form.canSubmit}
          isSubmitting={form.isSubmitting}
        />
      </div>
    </form>
  )
}

function ModeFields({
  form,
}: {
  form: ReturnType<typeof useLandingForm>
}) {
  if (form.mode === InterviewMode.JobInterview) {
    return (
      <p className="text-body text-muted-foreground">
        {LANDING_COPY.jobInterviewComingSoon}
      </p>
    )
  }

  return <SkillPickerField value={form.skillId} onChange={form.setSkillId} />
}