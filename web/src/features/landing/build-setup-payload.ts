import { InterviewType, type SetupPayload } from '@/types/api'
import { DEFAULT_INTERVIEW_DURATION_MINUTES } from './landing.constants'
import { InterviewLevel } from './interview-level'
import { InterviewMode } from './interview-mode'
import { toContentLevel } from './to-content-level'

type BuildSetupPayloadInput = {
  mode: InterviewMode
  skillId: string
  level: InterviewLevel
  durationMinutes?: number
}

export function buildSetupPayload({
  mode,
  skillId,
  level,
  durationMinutes = DEFAULT_INTERVIEW_DURATION_MINUTES,
}: BuildSetupPayloadInput): SetupPayload {
  switch (mode) {
    case InterviewMode.SkillInterview:
      return {
        interviewType: InterviewType.Skill,
        skillId: skillId.trim().toLowerCase(),
        level: toContentLevel(level),
        durationMinutes,
      }
    case InterviewMode.JobInterview:
      return {
        interviewType: InterviewType.Job,
      }
    default: {
      const exhaustiveMode: never = mode
      throw new Error(`Unsupported interview mode: ${exhaustiveMode}`)
    }
  }
}

export function canStartInterview({
  mode,
  skillId,
}: Pick<BuildSetupPayloadInput, 'mode' | 'skillId'>): boolean {
  switch (mode) {
    case InterviewMode.SkillInterview:
      return skillId.trim().length > 0
    case InterviewMode.JobInterview:
      return false
    default: {
      const exhaustiveMode: never = mode
      throw new Error(`Unsupported interview mode: ${exhaustiveMode}`)
    }
  }
}