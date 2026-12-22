import type { SetupPayload } from '@/types/api'
import { InterviewLevel } from './interview-level'
import { InterviewMode } from './interview-mode'

const ROLE_FALLBACK = 'Interview candidate'
const ROLE_MAX_LENGTH = 80

type BuildSetupPayloadInput = {
  mode: InterviewMode
  jobDescription: string
  skill: string
  level: InterviewLevel
}

/**
 * Maps landing-page form state onto the existing session setup API.
 */
export function buildSetupPayload({
  mode,
  jobDescription,
  skill,
  level,
}: BuildSetupPayloadInput): SetupPayload {
  const levelLabel = formatInterviewLevel(level)

  switch (mode) {
    case InterviewMode.JobDescription: {
      const trimmedDescription = jobDescription.trim()
      return {
        role: deriveRoleFromJobDescription(trimmedDescription),
        jobDescription: `${trimmedDescription}\n\nInterview level: ${levelLabel}`,
      }
    }
    case InterviewMode.SkillBased: {
      const trimmedSkill = skill.trim()
      return {
        role: trimmedSkill,
        jobDescription: `Skill-based interview focused on ${trimmedSkill}.\n\nInterview level: ${levelLabel}`,
      }
    }
    default: {
      const exhaustiveMode: never = mode
      throw new Error(`Unsupported interview mode: ${exhaustiveMode}`)
    }
  }
}

/** Returns whether the current mode has enough input to start. */
export function canStartInterview({
  mode,
  jobDescription,
  skill,
}: Pick<BuildSetupPayloadInput, 'mode' | 'jobDescription' | 'skill'>): boolean {
  switch (mode) {
    case InterviewMode.JobDescription:
      return jobDescription.trim().length > 0
    case InterviewMode.SkillBased:
      return skill.trim().length > 0
    default: {
      const exhaustiveMode: never = mode
      throw new Error(`Unsupported interview mode: ${exhaustiveMode}`)
    }
  }
}

function deriveRoleFromJobDescription(jobDescription: string): string {
  const firstLine = jobDescription
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.length > 0)

  if (!firstLine) {
    return ROLE_FALLBACK
  }

  return firstLine.slice(0, ROLE_MAX_LENGTH)
}

function formatInterviewLevel(level: InterviewLevel): string {
  switch (level) {
    case InterviewLevel.Beginner:
      return 'Beginner'
    case InterviewLevel.Intermediate:
      return 'Intermediate'
    case InterviewLevel.Advanced:
      return 'Advanced'
    default: {
      const exhaustiveLevel: never = level
      throw new Error(`Unsupported interview level: ${exhaustiveLevel}`)
    }
  }
}
