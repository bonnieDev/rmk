import { useEffect, useRef, type RefObject } from 'react'
import { RABBIT_PATH } from '../Rabbit/art'
import './RabbitRun.css'

export interface Point {
  x: number
  y: number
}

interface Props {
  /** where the visitor's cursor (or last touch) was */
  cursor: Point | null
  /** the case he's heading for: the hole opens there if it's on screen */
  target: () => Element | null
  /** set once he's out: from here moving the mouse doesn't shake him off */
  outRef: RefObject<boolean>
  /** set by a press, a key or the wheel: he lets go and nothing opens */
  caughtRef: RefObject<boolean>
  onDone: () => void
}

/** ms: the buzz, he comes out, looks at you, runs for the cursor, bites, drags it to the hole, and you fall in */
const T = { buzz: 1700, out: 260, look: 420, dash: 780, bite: 420, drag: 1250, fall: 1300 }
/** a glitch every GAP ms, never more than three in a second (WCAG 2.3.1) */
const GAP = 380
const GLITCH = 120

/** the drawing's own box, and where his mouth is in it */
const BOX = { w: 860, h: 872, mx: 14, my: 404 }

/** He comes apart on slanted, lightning-shaped cuts, not flat scan lines */
const CUTS = [
  '-80,-60 940,-60 940,150 560,235 600,180 -80,290',
  '-80,290 600,180 560,235 940,150 940,400 420,500 470,430 -80,520',
  '-80,520 470,430 420,500 940,400 940,610 380,690 430,625 -80,720',
  '-80,720 430,625 380,690 940,610 940,940 -80,940',
]

/** The rabbit hole's torn edge, about 1 across from the middle */
const HOLE = [
  [0, 1.08], [9, 0.72], [27, 0.86], [34, 0.66], [58, 0.98], [66, 0.74], [81, 0.8], [96, 0.64],
  [118, 1.02], [124, 0.78], [149, 0.7], [163, 0.95], [171, 0.76], [188, 1.1], [197, 0.68], [221, 0.84],
  [229, 0.62], [247, 0.94], [262, 0.7], [283, 0.88], [290, 0.66], [312, 1.04], [321, 0.75], [344, 0.7],
]
  .map(([deg, r]) => {
    const a = (deg / 180) * Math.PI
    return `${(Math.cos(a) * r).toFixed(3)},${(Math.sin(a) * r).toFixed(3)}`
  })
  .join(' ')
/** the walls going past on the way down; odd, so the bottom is black */
const RINGS = 5

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

/** A lightning path between two points: sharp teeth, true at both ends */
function bolt(a: Point, b: Point, t: number, teeth: number, size: number): Point {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const saw = Math.abs(((t * teeth) % 2) - 1) * 2 - 1
  const off = saw * size * Math.min(1, t * 6, (1 - t) * 6)
  return {
    x: a.x + (b.x - a.x) * t - ((b.y - a.y) / d) * off,
    y: a.y + (b.y - a.y) * t + ((b.x - a.x) / d) * off,
  }
}

/**
 * Jagged Rabbit's run (Bonnie): the middle of the page buzzes, he comes out of
 * it, glitches across, grabs the cursor and takes it down a rabbit hole, which
 * comes out in one of the worlds.
 * Decorative; the floor's live region says what's happening in words.
 */
export function RabbitRun({ cursor, target, outRef, caughtRef, onDone }: Props) {
  const rabbitRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<SVGSVGElement>(null)
  const crackRef = useRef<SVGPolylineElement>(null)
  const trailRef = useRef<SVGPolylineElement>(null)
  const holeRef = useRef<SVGGElement>(null)
  const latest = useRef({ cursor, target, onDone })
  latest.current = { cursor, target, onDone }

  useEffect(() => {
    const rabbit = rabbitRef.current!
    const arrow = cursorRef.current!
    const crack = crackRef.current!
    const trailEl = trailRef.current!
    const cuts = [...rabbit.querySelectorAll<SVGGElement>('.run__cut')]
    const rings = [...holeRef.current!.querySelectorAll<SVGPolygonElement>('polygon')]
    const ghost = rabbit.querySelector<SVGGElement>('.run__ghost')!
    const { innerWidth: W, innerHeight: H } = window
    const mid = { x: W / 2, y: H / 2 }
    const size = clamp(W * 0.36, 170, 340)
    const at = latest.current.cursor ?? { x: W * 0.76, y: H * 0.66 }
    const cur = { x: clamp(at.x, 24, W - 24), y: clamp(at.y, 24, H - 24) }
    const start = { x: mid.x - size * 0.3, y: mid.y }

    let raf = 0
    let prev = 0
    let t = 0
    let glitchAt = 0
    let crackAt = -1
    let face = 1
    let end: Point | null = null
    let trail: Point[] = []

    /** his mouth goes at x, y; face 1 is left, the way he's drawn */
    const put = (p: Point, scale: number, tilt: number) => {
      rabbit.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${tilt}deg) scale(${face * scale}, ${scale})`
    }
    const putCursor = (p: Point, tilt = 0) => {
      arrow.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${tilt}deg)`
    }
    const drawTrail = (p: Point | null) => {
      if (p) trail.push(p)
      trail = trail.slice(-14)
      trailEl.setAttribute('points', trail.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' '))
    }
    let apart = false
    const glitch = (on: boolean) => {
      if (on === apart) return
      apart = on
      cuts.forEach((c, i) => {
        c.setAttribute('transform', on ? `translate(${(i % 2 ? 1 : -1) * rnd(40, 130)} ${rnd(-10, 10)})` : '')
      })
      ghost.setAttribute('transform', on ? `translate(${rnd(50, 90)} ${rnd(-30, 30)})` : '')
      ghost.style.opacity = on ? '1' : '0'
    }

    const frame = (now: number) => {
      // a hidden tab stops the clock instead of jumping ahead
      const dt = prev ? Math.min(50, now - prev) : 0
      prev = now
      if (caughtRef.current) {
        rabbit.style.opacity = '0'
        arrow.style.opacity = '0'
        crack.setAttribute('points', '')
        drawTrail(null)
        trailEl.setAttribute('points', '')
        holeRef.current!.style.opacity = '0'
        return
      }
      t += dt
      raf = requestAnimationFrame(frame)

      // the buzz: one line of lightning in the middle, growing and trembling.
      // Only its shape changes, never its brightness
      if (t < T.buzz + T.out) {
        if (t - crackAt > 70) {
          crackAt = t
          const reach = clamp(t / T.buzz, 0.08, 1) * Math.min(W * 0.42, 420)
          const n = 14
          const pts = Array.from({ length: n + 1 }, (_, i) => {
            const k = i / n
            const y = (i % 2 ? 1 : -1) * rnd(4, 26) * Math.sin(k * Math.PI)
            return `${(mid.x - reach + k * reach * 2).toFixed(1)},${(mid.y + y).toFixed(1)}`
          })
          crack.setAttribute('points', pts.join(' '))
        }
      } else if (crackAt >= 0) {
        crackAt = -1
        crack.setAttribute('points', '')
      }

      let s = t - T.buzz
      if (s < 0) return
      if (!outRef.current) {
        outRef.current = true
        rabbit.style.opacity = '1'
        arrow.style.opacity = '1'
        putCursor(cur)
        face = cur.x < start.x ? 1 : -1
      }
      if (s - glitchAt > GAP) glitchAt = s
      const broken = s - glitchAt < GLITCH
      glitch(broken)
      const full = size / BOX.w

      if (s < T.out) return put(start, full * (0.2 + 0.8 * (s / T.out)), 0)
      s -= T.out
      if (s < T.look) return put(start, full, 0)
      s -= T.look
      if (s < T.dash) {
        // he skips: mid-glitch he's already further along
        const k = clamp(inOut(s / T.dash) + (broken ? 0.07 : 0), 0, 1)
        const p = bolt(start, cur, k, 5, 34)
        drawTrail(p)
        return put(p, full, Math.sin(k * 16) * 6)
      }
      s -= T.dash
      if (s < T.bite) {
        const shake = Math.sin(s / 22) * 5
        putCursor({ x: cur.x + shake, y: cur.y }, shake * 2)
        drawTrail(cur)
        return put({ x: cur.x + shake, y: cur.y }, full, shake)
      }
      s -= T.bite
      if (!end) {
        const r = latest.current.target()?.getBoundingClientRect()
        const seen = r && r.bottom > 80 && r.top < H - 60 && r.right > 0 && r.left < W
        end = seen
          ? { x: r.left + r.width / 2, y: clamp(r.top + r.height / 2, 100, H - 80) }
          : { x: W * (cur.x < mid.x ? 0.74 : 0.26), y: H * (cur.y < mid.y ? 0.7 : 0.34) }
        face = end.x < cur.x ? 1 : -1
        trail = []
      }
      const raw = clamp(s / T.drag, 0, 1)
      const k = clamp(inOut(raw) + (broken && raw < 0.8 ? 0.05 : 0), 0, 1)
      const p = bolt(cur, end, k, 7, 40)
      // the hole tears open ahead of him, lying flat; he shrinks as he goes in
      const sink = 1 - 0.94 * clamp((raw - 0.72) / 0.28, 0, 1)
      const fall = clamp((s - T.drag) / T.fall, 0, 1)
      const open = clamp(raw / 0.35, 0, 1) * size * 0.62
      const far = Math.hypot(W, H) * 1.7
      rings.forEach((ring, i) => {
        // the first is the mouth of the hole; the rest are its walls going by
        const f = clamp((fall - i * 0.1) / 0.5, 0, 1) ** 2
        const rad = (i ? 0 : open) + f * far
        const flat = i ? 1 : 0.42 + 0.58 * Math.min(1, fall * 3)
        const drift = Math.min(1, fall * 1.6)
        const x = end!.x + (mid.x - end!.x) * drift
        const y = end!.y + (mid.y - end!.y) * drift
        ring.setAttribute('transform', `translate(${x} ${y}) rotate(${i * 37}) scale(${rad} ${rad * flat})`)
      })
      if (raw >= 1) {
        rabbit.style.opacity = '0'
        arrow.style.opacity = '0'
        trailEl.setAttribute('points', '')
      } else drawTrail(p)
      putCursor(p, Math.sin(k * 30) * 14)
      put(p, full * sink, Math.sin(k * 20) * 7)
      if (fall >= 1) {
        cancelAnimationFrame(raf)
        latest.current.onDone()
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [outRef, caughtRef])

  return (
    <div className="run" aria-hidden="true">
      <svg className="run__sky">
        <g className="run__hole" ref={holeRef}>
          {Array.from({ length: RINGS }, (_, i) => (
            <polygon key={i} points={HOLE} transform="scale(0)" />
          ))}
        </g>
        <polyline className="run__trail" ref={trailRef} />
        <polyline className="run__crack" ref={crackRef} />
      </svg>
      <svg className="run__cursor" ref={cursorRef} viewBox="0 0 28 40" width="28" height="40">
        <path d="M2 2V31L9 25L14 37L20 34L15 23H25Z" />
      </svg>
      <div className="run__rabbit" ref={rabbitRef}>
        <svg
          viewBox={`0 0 ${BOX.w} ${BOX.h}`}
          width={BOX.w}
          height={BOX.h}
          style={{ left: -BOX.mx, top: -BOX.my }}
        >
          <defs>
            <g id="run-hare">
              {/* pale steel under the ink, so he's never black on black or reversed */}
              <path className="run__paper" d={RABBIT_PATH} />
              <g fill="#fff">
                <ellipse cx="123" cy="381" rx="27" ry="48" transform="rotate(14 123 381)" />
                <ellipse cx="53" cy="372" rx="17" ry="36" transform="rotate(14 53 373)" />
              </g>
              <path className="run__ink" d={RABBIT_PATH} fillRule="evenodd" />
            </g>
            {CUTS.map((pts, i) => (
              <clipPath id={`run-cut-${i}`} key={pts}>
                <polygon points={pts} />
              </clipPath>
            ))}
          </defs>
          <g className="run__ghost">
            <path d={RABBIT_PATH} fillRule="evenodd" />
          </g>
          {CUTS.map((pts, i) => (
            <g className="run__cut" key={pts}>
              <use href="#run-hare" clipPath={`url(#run-cut-${i})`} />
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}
