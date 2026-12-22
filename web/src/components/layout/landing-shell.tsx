import type { ReactNode } from 'react'
import landingBackground from '@/assets/interview/Soft Lavender Organic Waves.png'

type LandingShellProps = {
  children: ReactNode
}

/** Full-viewport lavender canvas used by the interview landing page. */
export function LandingShell({ children }: LandingShellProps) {
  return (
    <div
      className="relative flex min-h-svh items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-10 sm:px-6"
      style={{ backgroundImage: `url(${landingBackground})` }}
    >
      <div className="relative z-10 flex w-full max-w-[44rem] flex-col items-center gap-8">
        {children}
      </div>
    </div>
  )
}
