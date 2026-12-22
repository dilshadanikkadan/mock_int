/**
 * Fixed interview setup modes shown on the landing page.
 * Const objects are used instead of TypeScript enums because the app
 * tsconfig enables `erasableSyntaxOnly`.
 */
export const InterviewMode = {
  JobDescription: 'JOB_DESCRIPTION',
  SkillBased: 'SKILL_BASED',
} as const

export type InterviewMode = (typeof InterviewMode)[keyof typeof InterviewMode]

/** Narrow a raw tab value to a known interview mode. */
export function isInterviewMode(value: string): value is InterviewMode {
  return (
    value === InterviewMode.JobDescription || value === InterviewMode.SkillBased
  )
}
