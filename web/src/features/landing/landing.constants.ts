import { InterviewLevel } from './interview-level'
import { InterviewMode } from './interview-mode'

export const LANDING_COPY = {
  brandName: 'Startrdn',
  brandProduct: 'AI Interview',
  headingLead: 'Start an',
  headingAccent: 'AI Interview',
  subtitle:
    'Turn a job description or skill into a realistic interview in seconds.',
  jobDescriptionLabel: 'Job Description',
  jobDescriptionPlaceholder: 'Paste the job description here...',
  skillLabel: 'Skill',
  skillPlaceholder: 'e.g. React, System Design, SQL',
  useSample: 'Use a sample',
  interviewLevel: 'Interview Level',
  startInterview: 'Start Interview',
  startingInterview: 'Starting interview…',
} as const

export const INTERVIEW_MODE_OPTIONS = [
  {
    value: InterviewMode.JobDescription,
    label: 'Job Description',
  },
  {
    value: InterviewMode.SkillBased,
    label: 'Skill Based',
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

export const SAMPLE_JOB_DESCRIPTION = `Senior Frontend Engineer

We are looking for a Senior Frontend Engineer to design and ship polished product experiences.

Responsibilities:
- Build accessible, high-performance React interfaces
- Partner with design and backend teams on API contracts
- Improve frontend architecture, testing, and developer experience

Requirements:
- 5+ years building production web applications
- Strong TypeScript, React, and CSS fundamentals
- Experience with component systems and design tokens
- Clear communication and ownership of delivery`

export const SAMPLE_SKILL = 'React'

export const SUGGESTED_SKILLS = [
  'React',
  'TypeScript',
  'System Design',
  'Python',
  'SQL',
  'Node.js',
] as const
