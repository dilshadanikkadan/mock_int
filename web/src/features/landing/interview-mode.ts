/**
 * Interview setup types on the landing page.
 */
export const InterviewMode = {
  SkillInterview: 'SKILL_INTERVIEW',
  JobInterview: 'JOB_INTERVIEW',
} as const

export type InterviewMode = (typeof InterviewMode)[keyof typeof InterviewMode]

export function isInterviewMode(value: string): value is InterviewMode {
  return (
    value === InterviewMode.SkillInterview || value === InterviewMode.JobInterview
  )
}