import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateSessionMutation } from '@/api/hooks'
import { useSessionStore } from '@/store/session'
import { buildSetupPayload, canStartInterview } from '../build-setup-payload'
import { InterviewLevel } from '../interview-level'
import { InterviewMode } from '../interview-mode'
import { SAMPLE_JOB_DESCRIPTION, SAMPLE_SKILL } from '../landing.constants'

/** Owns landing-page form state and session creation. */
export function useLandingForm() {
  const navigate = useNavigate()
  const setActiveSessionId = useSessionStore((state) => state.setActiveSessionId)
  const createSession = useCreateSessionMutation()

  const [mode, setMode] = useState<InterviewMode>(InterviewMode.JobDescription)
  const [jobDescription, setJobDescription] = useState('')
  const [skill, setSkill] = useState('')
  const [level, setLevel] = useState<InterviewLevel>(InterviewLevel.Intermediate)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const canSubmit = canStartInterview({ mode, jobDescription, skill })

  function applySample() {
    switch (mode) {
      case InterviewMode.JobDescription:
        setJobDescription(SAMPLE_JOB_DESCRIPTION)
        break
      case InterviewMode.SkillBased:
        setSkill(SAMPLE_SKILL)
        break
      default: {
        const exhaustiveMode: never = mode
        throw new Error(`Unsupported interview mode: ${exhaustiveMode}`)
      }
    }
  }

  async function startInterview() {
    if (!canSubmit || createSession.isPending) {
      return
    }

    setSubmitError(null)

    try {
      const session = await createSession.mutateAsync(
        buildSetupPayload({ mode, jobDescription, skill, level }),
      )
      setActiveSessionId(session.id)
      navigate(`/interview/${session.id}`)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to start the interview. Please try again.'
      setSubmitError(message)
    }
  }

  return {
    mode,
    setMode,
    jobDescription,
    setJobDescription,
    skill,
    setSkill,
    level,
    setLevel,
    canSubmit,
    isSubmitting: createSession.isPending,
    submitError,
    applySample,
    startInterview,
  }
}
