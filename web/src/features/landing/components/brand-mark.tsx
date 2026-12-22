import { Sparkles } from 'lucide-react'
import { LANDING_COPY } from '../landing.constants'

/** Compact product lockup used at the top of the landing page. */
export function BrandMark() {
  return (
    <div className="flex items-center justify-center gap-2">
      <Sparkles className="size-4 text-brand" aria-hidden="true" />
      <p className="text-caption tracking-tight text-heading">
        <span className="font-semibold">{LANDING_COPY.brandName}</span>{' '}
        <span className="font-medium text-muted-foreground">
          {LANDING_COPY.brandProduct}
        </span>
      </p>
    </div>
  )
}
