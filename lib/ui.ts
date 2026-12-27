const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

export const pillPrimary = `inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${focusRing}`

export const pillDark =
  'inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground/90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ' +
  focusRing

export const pillOutline = `inline-flex items-center justify-center gap-2 rounded-full bg-card px-5 text-sm font-semibold text-foreground ring-1 ring-border transition-colors hover:bg-secondary active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${focusRing}`

export const iconButton = `grid size-11 shrink-0 place-items-center rounded-full bg-card text-foreground shadow-sm ring-1 ring-border/60 transition hover:bg-secondary active:scale-95 ${focusRing}`

export const cardSurface = 'rounded-[1.75rem] bg-card shadow-sm ring-1 ring-border/50'

export const eyebrow =
  'text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-primary md:text-[11px] md:tracking-[0.22em]'
