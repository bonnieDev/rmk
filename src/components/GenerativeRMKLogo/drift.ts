import { useEffect, useState } from 'react'
import type { LogoPalette } from '../../data/projects'

/**
 * The mark's palette drifts slowly around the color wheel, so it never sits
 * still as one fixed trio. Every mark reads the same clock, so the big mark
 * on Home and the small ones in the mastheads always agree.
 */

/** One full trip around the wheel */
const PERIOD_MS = 240_000
/** How often the color moves; each cell's fill eases across the step */
export const DRIFT_STEP_MS = 1500
/** Start on the amber the site was built around */
const START_HUE = 36
const BASE = '#f8fafc'
/** On a white slab: void-black cells, and accents deep enough to hold */
const BASE_ON_LIGHT = '#020408'

export function driftPalette(now = Date.now(), onLight = false): LogoPalette {
  const h = (START_HUE + (now / PERIOD_MS) * 360) % 360
  const hue = (d: number) => (h + d).toFixed(1)
  if (onLight) {
    return { ink: BASE_ON_LIGHT, accents: [`hsl(${hue(0)} 92% 44%)`, `hsl(${hue(18)} 88% 52%)`, `hsl(${hue(-16)} 85% 36%)`] }
  }
  return {
    ink: BASE,
    // one family at a time: a bright tone, a pale one, a deep one
    accents: [`hsl(${hue(0)} 82% 60%)`, `hsl(${hue(18)} 88% 74%)`, `hsl(${hue(-16)} 62% 50%)`],
  }
}

/** The drifting palette. Holds still when paused or when motion is reduced. */
export function useDriftPalette(active: boolean, onLight = false): LogoPalette {
  // reduced motion: every mark holds the starting amber
  const [palette, setPalette] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? driftPalette(0, onLight) : driftPalette(Date.now(), onLight),
  )
  useEffect(() => {
    if (!active) return undefined
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) return undefined
    const step = () => setPalette(driftPalette(Date.now(), onLight))
    step()
    const id = window.setInterval(step, DRIFT_STEP_MS)
    return () => window.clearInterval(id)
  }, [active, onLight])
  return palette
}
