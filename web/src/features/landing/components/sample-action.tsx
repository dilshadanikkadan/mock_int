import { FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LANDING_COPY } from '../landing.constants'

type SampleActionProps = {
  onApplySample: () => void
}

/** Fills the active field with a ready-made example. */
export function SampleAction({ onApplySample }: SampleActionProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onApplySample}
      className="h-auto gap-1.5 px-1.5 py-1 text-brand hover:bg-brand-soft hover:text-brand"
    >
      <FileText className="size-3.5" aria-hidden="true" />
      {LANDING_COPY.useSample}
    </Button>
  )
}
