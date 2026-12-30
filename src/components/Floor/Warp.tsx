import { forwardRef, useImperativeHandle, useRef } from 'react'

export interface WarpApi {
  /** bend everything on screen, outward from a point; `push` is px, `ms` how long it takes */
  warp: (x: number, y: number, push: number, ms: number) => void
  /** stop a ripple right where it is, and let it go again */
  freeze: (on: boolean) => void
}

/** Rings that push outward and inward, as a picture: red is sideways, green is up and down (128 = stay put) */
let rings = ''
const drawRings = () => {
  if (rings) return rings
  const n = 512
  const c = document.createElement('canvas')
  c.width = c.height = n
  const pen = c.getContext('2d')
  if (!pen) return ''
  const img = pen.createImageData(n, n)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const dx = (x + 0.5) / (n / 2) - 1
      const dy = (y + 0.5) / (n / 2) - 1
      const d = Math.hypot(dx, dy)
      // strongest at the front of the wave, calmer behind it, nothing at the rim
      const s = d < 1 ? Math.sin(2 * Math.PI * 3 * d) * Math.min(1, d * 5) * Math.min(1, (1 - d) * 6) * (0.35 + 0.65 * d) : 0
      img.data.set([128 + (127 * s * dx) / (d || 1), 128 + (127 * s * dy) / (d || 1), 128, 255], (y * n + x) * 4)
    }
  pen.putImageData(img, 0, 0)
  return (rings = c.toDataURL('image/png'))
}

/**
 * The whole site ripples, the way it does under the Kinedic Drop: one filter
 * over everything on screen (page, holes, words, Jagged Rabbit) that moves
 * pixels by where they are in a growing set of rings. Decorative, and only
 * Jagged Rabbit sets it off, so it never happens under reduced motion.
 */
export const Warp = forwardRef<WarpApi>(function Warp(_, ref) {
  const svgRef = useRef<SVGSVGElement>(null)
  const rafRef = useRef(0)
  const frozenRef = useRef(false)
  useImperativeHandle(ref, () => ({
    freeze(on) {
      frozenRef.current = on
    },
    warp(x, y, push, ms) {
      const svg = svgRef.current!
      const all = svg.closest<HTMLElement>('.floor')!
      const map = svg.querySelector('feImage')!
      const move = svg.querySelector('feDisplacementMap')!
      const src = drawRings()
      if (!src) return
      if (map.getAttribute('href') !== src) map.setAttribute('href', src)
      const { innerWidth: w, innerHeight: h } = window
      const reach = 1.35 * Math.hypot(Math.max(x, w - x), Math.max(y, h - y))
      cancelAnimationFrame(rafRef.current)
      let t = 0
      let prev = performance.now()
      const step = (now: number) => {
        // the same clock as Jagged Rabbit's: a slow frame waits instead of skipping ahead
        const dt = Math.max(0, Math.min(50, now - prev))
        prev = now
        if (frozenRef.current) {
          rafRef.current = requestAnimationFrame(step)
          return
        }
        t += dt
        const k = t / ms
        if (k >= 1) {
          all.style.filter = ''
          return
        }
        const r = 90 + (reach - 90) * (1 - (1 - k) ** 1.7)
        map.setAttribute('x', String(x - r))
        map.setAttribute('y', String(y - r))
        map.setAttribute('width', String(2 * r))
        map.setAttribute('height', String(2 * r))
        // hits at once, then settles
        move.setAttribute('scale', String(2 * push * Math.min(1, k / 0.08) * (1 - k) ** 1.2))
        all.style.filter = 'url(#floor-warp)'
        rafRef.current = requestAnimationFrame(step)
      }
      rafRef.current = requestAnimationFrame(step)
    },
  }))
  return (
    <svg ref={svgRef} width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="floor-warp" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feFlood floodColor="rgb(128,128,128)" result="still" />
        <feImage result="rings" preserveAspectRatio="none" x="0" y="0" width="1" height="1" />
        <feComposite in="rings" in2="still" operator="over" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
})
