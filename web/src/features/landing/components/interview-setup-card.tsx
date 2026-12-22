import type { FormEvent } from 'react'
import { InterviewMode } from '../interview-mode'
import { useLandingForm } from '../hooks/use-landing-form'
import { InterviewLevelPicker } from './interview-level-picker'
import { InterviewModeTabs } from './interview-mode-tabs'
import { JobDescriptionField } from './job-description-field'
import { SkillInputField } from './skill-input-field'
import { StartInterviewButton } from './start-interview-button'

/** Setup card that collects mode, prompt, and difficulty before starting. */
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
        <InterviewLevelPicker value={form.level} onChange={form.setLevel} />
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
  switch (form.mode) {
    case InterviewMode.JobDescription:
      return (
        <JobDescriptionField
          value={form.jobDescription}
          onChange={form.setJobDescription}
          onApplySample={form.applySample}
        />
      )
    case InterviewMode.SkillBased:
      return (
        <SkillInputField
          value={form.skill}
          onChange={form.setSkill}
          onApplySample={form.applySample}
        />
      )
    default: {
      const exhaustiveMode: never = form.mode
      throw new Error(`Unsupported interview mode: ${exhaustiveMode}`)
    }
  }
}
