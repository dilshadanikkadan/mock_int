import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateSessionMutation, useSkillsQuery } from '@/api/hooks'
import { useSessionStore } from '@/store/session'
import { buildSetupPayload, canStartInterview } from '../build-setup-payload'
import { DEFAULT_SKILL_ID } from '../landing.constants'
import { InterviewLevel } from '../interview-level'
import { InterviewMode } from '../interview-mode'

export function useLandingForm() {
  const navigate = useNavigate()
  const setActiveSessionId = useSessionStore((state) => state.setActiveSessionId)
  const createSession = useCreateSessionMutation()
  const { data: skills } = useSkillsQuery()

  const [mode, setMode] = useState<InterviewMode>(InterviewMode.SkillInterview)
  const [skillId, setSkillId] = useState('')
  const [level, setLevel] = useState<InterviewLevel>(InterviewLevel.Intermediate)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (!skillId && skills?.length) {
      const preferred = skills.find((s) => s.id === DEFAULT_SKILL_ID)
      setSkillId(preferred?.id ?? skills[0].id)
    }
  }, [skillId, skills])

  const canSubmit = canStartInterview({ mode, skillId })

  function applySample() {
    if (mode === InterviewMode.SkillInterview) {
      setSkillId(DEFAULT_SKILL_ID)
    }
  }

  async function startInterview() {
    if (!canSubmit || createSession.isPending) {
      return
    }

    setSubmitError(null)

    try {
      const session = await createSession.mutateAsync(
        buildSetupPayload({ mode, skillId, level }),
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
    skillId,
    setSkillId,
    level,
    setLevel,
    canSubmit,
    isSubmitting: createSession.isPending,
    submitError,
    applySample,
    startInterview,
  }
}