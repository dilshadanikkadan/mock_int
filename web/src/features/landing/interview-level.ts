/**
 * Difficulty bands for a generated interview.
 * Const objects are used instead of TypeScript enums because the app
 * tsconfig enables `erasableSyntaxOnly`.
 */
export const InterviewLevel = {
  Beginner: 'BEGINNER',
  Intermediate: 'INTERMEDIATE',
  Advanced: 'ADVANCED',
} as const

export type InterviewLevel =
  (typeof InterviewLevel)[keyof typeof InterviewLevel]
