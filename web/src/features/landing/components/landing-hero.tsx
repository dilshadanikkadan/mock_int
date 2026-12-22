import { LANDING_COPY } from '../landing.constants'

/** Headline and supporting sentence above the setup card. */
export function LandingHero() {
  return (
    <header className="mx-auto max-w-2xl text-center">
      <h1 className="text-display">
        {LANDING_COPY.headingLead}{' '}
        <span className="relative inline-block text-brand">
          {LANDING_COPY.headingAccent}
          <HeadingSparkle />
        </span>
      </h1>
      <p className="text-lead mt-3">{LANDING_COPY.subtitle}</p>
    </header>
  )
}

function HeadingSparkle() {
  return (
    <svg
      className="absolute -top-1 -right-5 size-5 text-brand-muted sm:-right-6 sm:size-6"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2.5v4M12 17.5v4M4.5 12h4M15.5 12h4M6.4 6.4l2.4 2.4M15.2 15.2l2.4 2.4M17.6 6.4l-2.4 2.4M8.8 15.2l-2.4 2.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
