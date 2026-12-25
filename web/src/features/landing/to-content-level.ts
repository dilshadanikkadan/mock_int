import { InterviewLevel } from './interview-level'

/** Maps UI level to curriculum file names on the API. */
export function toContentLevel(level: InterviewLevel): string {
  switch (level) {
    case InterviewLevel.Beginner:
      return 'beginner'
    case InterviewLevel.Intermediate:
      return 'intermediate'
    case InterviewLevel.Advanced:
      return 'advanced'
    default: {
      const exhaustiveLevel: never = level
      throw new Error(`Unsupported interview level: ${exhaustiveLevel}`)
    }
  }
}