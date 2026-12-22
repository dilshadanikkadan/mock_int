import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LANDING_COPY } from '../landing.constants'

type StartInterviewButtonProps = {
  isDisabled: boolean
  isSubmitting: boolean
}

/** Full-width primary action that submits the landing setup form. */
export function StartInterviewButton({
  isDisabled,
  isSubmitting,
}: StartInterviewButtonProps) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={isDisabled || isSubmitting}
      className="h-12 w-full rounded-xl bg-primary text-base font-semibold text-primary-foreground shadow-brand hover:bg-primary/90"
    >
      <Play className="size-4 fill-current" aria-hidden="true" />
      {isSubmitting ? LANDING_COPY.startingInterview : LANDING_COPY.startInterview}
    </Button>
  )
}
