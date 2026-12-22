import { LandingShell } from '@/components/layout/landing-shell'
import { BrandMark } from '@/features/landing/components/brand-mark'
import { InterviewSetupCard } from '@/features/landing/components/interview-setup-card'
import { LandingHero } from '@/features/landing/components/landing-hero'

/** Public entry page for starting a job-description or skill-based interview. */
export function LandingPage() {
  return (
    <LandingShell>
      <BrandMark />
      <LandingHero />
      <InterviewSetupCard />
    </LandingShell>
  )
}
