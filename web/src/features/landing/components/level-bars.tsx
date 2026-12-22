type LevelBarsProps = {
  filledBars: number
  isActive: boolean
}

const BAR_HEIGHTS = ['h-2', 'h-3', 'h-4'] as const

/** Three-bar difficulty glyph used by each interview level option. */
export function LevelBars({ filledBars, isActive }: LevelBarsProps) {
  return (
    <span className="flex items-end gap-0.5" aria-hidden="true">
      {BAR_HEIGHTS.map((heightClass, index) => {
        const isFilled = index < filledBars
        return (
          <span
            key={heightClass}
            className={`${heightClass} w-1 rounded-sm ${
              isFilled
                ? isActive
                  ? 'bg-brand'
                  : 'bg-muted-foreground/45'
                : 'bg-muted-foreground/20'
            }`}
          />
        )
      })}
    </span>
  )
}
