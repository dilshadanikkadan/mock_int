import { InterviewLevel } from './interview-level'
import { InterviewMode } from './interview-mode'

export const LANDING_COPY = {
  brandName: 'Startrdn',
  brandProduct: 'AI Interview',
  headingLead: 'Start an',
  headingAccent: 'AI Interview',
  subtitle: 'Pick a skill and level to start a curriculum-based mock interview.',
  skillLabel: 'Skill',
  useSample: 'Use a sample',
  interviewLevel: 'Interview Level',
  startInterview: 'Start Interview',
  startingInterview: 'Starting interview…',
  jobInterviewComingSoon: 'Job interviews are not available yet.',
} as const

export const INTERVIEW_MODE_OPTIONS = [
  {
    value: InterviewMode.SkillInterview,
    label: 'Skill interview',
  },
  {
    value: InterviewMode.JobInterview,
    label: 'Job interview',
  },
] as const

export const INTERVIEW_LEVEL_OPTIONS = [
  {
    value: InterviewLevel.Beginner,
    label: 'Beginner',
    filledBars: 1,
  },
  {
    value: InterviewLevel.Intermediate,
    label: 'Intermediate',
    filledBars: 2,
  },
  {
    value: InterviewLevel.Advanced,
    label: 'Advanced',
    filledBars: 3,
  },
] as const

export const DEFAULT_INTERVIEW_DURATION_MINUTES = 30

export const DEFAULT_SKILL_ID = 'python'