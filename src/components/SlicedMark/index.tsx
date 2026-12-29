import { useEffect, useId, useRef, useState } from 'react'

/**
 * The RMK mark: three solid letters cut on an angle, the middle knocked loose
 * in amber. It keeps remaking itself: every few seconds, and on a tap, the cut
 * lands somewhere new. Under reduced motion it holds the first cut.
 */
const R = 'M0 0H60L72 12V48L60 60L78 100H50L34 62H26V100H0ZM26 22V40H46V22Z'
const M = 'M0 0H28L46 34L64 0H92V100H66V46L52 72H40L26 46V100H0Z'
const K = 'M0 0H26V36L52 0H82L48 48L84 100H53L30 64L26 70V100H0Z'

const LEFT = -14
const RIGHT = 280
/** white between the slices */
const GAP = 2.5
const REMAKE_MS = 6000
const MOVE_MS = 520

/** where the cut starts at each side, how thick, and how far each slice slides */
type Cut = [left: number, right: number, thick: number, top: number, middle: number, bottom: number]

/** Hand-picked, so RMK can be read on every one */
const CUTS: Cut[] = [
  [44, 26, 23, 0, 11, -4],
  [24, 42, 22, 3, -9, 2],
  [52, 38, 22, -3, 10, 0],
  [36, 36, 20, 4, -10, 4],
  [30, 14, 24, -2, 10, 0],
  [34, 50, 20, 0, -10, 3],
]

const band = (l1: number, r1: number, l2: number, r2: number) => `M${LEFT} ${l1}L${RIGHT} ${r1}V${r2}L${LEFT} ${l2}Z`

export function SlicedMark({ paused = false, remakes = 0 }: { paused?: boolean; remakes?: number }) {
  const id = useId().replace(/[^\w-]/g, '')
  const [cut, setCut] = useState<Cut>(CUTS[0])
  const now = useRef<Cut>(CUTS[0])
  const step = useRef(0)
  const frame = useRef(0)
  const seen = useRef(remakes)

  const remake = useRef(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    step.current = (step.current + 1) % CUTS.length
    const from = now.current
    const to = CUTS[step.current]
    const start = performance.now()
    cancelAnimationFrame(frame.current)
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / MOVE_MS))
      const e = 1 - (1 - p) ** 4
      now.current = from.map((v, i) => v + (to[i] - v) * e) as Cut
      setCut(now.current)
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  })

  useEffect(() => {
    if (paused) return undefined
    const timer = window.setInterval(() => remake.current(), REMAKE_MS)
    return () => window.clearInterval(timer)
  }, [paused])

  // the control the mark sits in asked for a remake
  useEffect(() => {
    if (remakes === seen.current) return
    seen.current = remakes
    remake.current()
  }, [remakes])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const [l, r, thick, top, middle, bottom] = cut
  const slices = [
    { d: band(-10, -10, l, r), x: top },
    { d: band(l + GAP, r + GAP, l + GAP + thick, r + GAP + thick), x: middle },
    { d: band(l + GAP * 2 + thick, r + GAP * 2 + thick, 110, 110), x: bottom },
  ]

  return (
    <svg className="sliced-mark" viewBox={`${LEFT} 0 ${RIGHT - LEFT} 100`} aria-hidden="true" focusable="false">
      <defs>
        <g id={`${id}l`} fillRule="evenodd">
          <path d={R} />
          <path d={M} transform="translate(84)" />
          <path d={K} transform="translate(182)" />
        </g>
        {slices.map((s, i) => (
          <clipPath key={i} id={`${id}${i}`}>
            <path d={s.d} />
          </clipPath>
        ))}
      </defs>
      {slices.map((s, i) => (
        <g key={i} transform={`translate(${s.x.toFixed(2)})`}>
          <g clipPath={`url(#${id}${i})`}>
            <use href={`#${id}l`} className={i === 1 ? 'sliced-mark__loose' : undefined} />
          </g>
        </g>
      ))}
    </svg>
  )
}
