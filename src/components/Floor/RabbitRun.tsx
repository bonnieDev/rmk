import { useEffect, useRef, type RefObject } from 'react'
import { NAME_PATH, RABBIT_PATH } from '../Rabbit/art'
import { Carrot, growCarrot } from './Carrot'
import { rabbitSound } from './rabbitSound'
import './RabbitRun.css'

export interface Point {
  x: number
  y: number
}

/** the first fall: on the way down to where it stops, then stopped dead */
export type Hang = false | 'fall' | 'frozen'

interface Props {
  /** where the visitor's cursor (or last touch) was */
  cursor: Point | null
  /** the project whose hole he's taking you down */
  target: string
  /** he's got the carrot: the floor drops out. Resolves when the holes are there, or false if they went back up */
  onDrop: (id: string, at: Point) => Promise<boolean>
  /** the fall has stopped halfway, and he hangs there while they read (Limbo) */
  hangRef: RefObject<Hang>
  /** he lands, or pushes off: the floor dips under him */
  onLand: (x: number, y: number, amount: number) => void
  /** out of nowhere, the leap at the carrot, the bite: the whole page ripples from the first moment */
  onJolt: (x: number, y: number, push: number, ms: number) => void
  /** the last jump, in: the whole site ripples from there */
  onPlunge: (x: number, y: number) => void
  /** set once he's out: from here moving the mouse doesn't shake him off */
  outRef: RefObject<boolean>
  /** set by a press, a key or the wheel: he lets go and nothing opens */
  caughtRef: RefObject<boolean>
  onDone: () => void
}

/** ms: the buzz, he comes out, looks at you, runs for the carrot, bites; then each hop, the crouch after it, the last one, in, and the ripple it leaves */
const T = { buzz: 900, out: 260, look: 900, dash: 780, bite: 420, hop: 560, crouch: 190, sink: 720, wake: 700 }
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
 * it, glitches across and bites the carrot the cursor has turned into. The floor
 * drops out, and he hops across the rabbit holes with it and jumps down one.
 * Decorative; the floor's live region says what's happening in words.
 */
export function RabbitRun({ cursor, target, outRef, caughtRef, hangRef, onDrop, onLand, onJolt, onPlunge, onDone }: Props) {
  const rabbitRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<SVGSVGElement>(null)
  const nameRef = useRef<HTMLDivElement>(null)
  const crackRef = useRef<SVGPolylineElement>(null)
  const trailRef = useRef<SVGPolylineElement>(null)
  const latest = useRef({ cursor, target, onDrop, onLand, onJolt, onPlunge, onDone })
  latest.current = { cursor, target, onDrop, onLand, onJolt, onPlunge, onDone }

  useEffect(() => {
    const rabbit = rabbitRef.current!
    const arrow = cursorRef.current!
    const crack = crackRef.current!
    const trailEl = trailRef.current!
    const cuts = [...rabbit.querySelectorAll<SVGGElement>('.run__cut')]
    const ghost = rabbit.querySelector<SVGGElement>('.run__ghost')!
    const { innerWidth: W, innerHeight: H } = window
    const mid = { x: W / 2, y: H / 2 }
    const size = clamp(W * 0.36, 170, 340)
    const at = latest.current.cursor ?? { x: W * 0.76, y: H * 0.66 }
    const cur = { x: clamp(at.x, 24, W - 24), y: clamp(at.y, 24, H - 24) }
    const start = { x: mid.x - size * 0.3, y: mid.y }

    const name = nameRef.current!
    name.style.top = `${mid.y + size * 0.64}px`
    let jolts = 0
    /** each jolt once, in order */
    const jolt = (n: number, p: Point, push: number, ms: number) => {
      if (jolts >= n) return
      jolts = n
      latest.current.onJolt(p.x, p.y, push, ms)
    }

    let raf = 0
    let prev = 0
    let t = 0
    let glitchAt = 0
    let crackAt = -1
    let face = 1
    /** the holes he hops across, the last one being his */
    let stops: Point[] | null = null
    let dropping = false
    /** where he is while the floor drops, and since when */
    let held = cur
    let dropAt = 0
    let landed = 0
    let plunged = false
    let hopAt = 0
    let trail: Point[] = []

    /** his mouth goes at x, y; face 1 is left, the way he's drawn */
    const put = (p: Point, scale: number, tilt: number) => {
      rabbit.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${tilt}deg) scale(${face * scale}, ${scale})`
    }
    const putCursor = (p: Point, tilt = 0) => {
      arrow.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${tilt}deg) scale(var(--shrink, 1))`
    }
    growCarrot(arrow, 1)
    putCursor(cur)
    const drawTrail = (p: Point | null) => {
      if (p) trail.push(p)
      trail = trail.slice(-14)
      trailEl.setAttribute('points', trail.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' '))
    }
    let apart = false
    const glitch = (on: boolean) => {
      if (on === apart) return
      apart = on
      if (on && hangRef.current !== 'frozen') rabbitSound.glitch()
      cuts.forEach((c, i) => {
        c.setAttribute('transform', on ? `translate(${(i % 2 ? 1 : -1) * rnd(40, 130)} ${rnd(-10, 10)})` : '')
      })
      ghost.setAttribute('transform', on ? `translate(${rnd(50, 90)} ${rnd(-30, 30)})` : '')
      ghost.style.opacity = on ? '1' : '0'
    }

    /** where his mouth is when he stands on a hole */
    const hopSize = (size / BOX.w) * 0.72
    const stand = (h: Point, f: number, low = 0): Point => ({
      x: h.x - f * 400 * hopSize,
      y: h.y - (400 - low) * hopSize,
    })
    /** two holes on the way, well apart, then the one he wants */
    const plan = () => {
      const seen = [...document.querySelectorAll<HTMLElement>('.hole')]
        .map((el) => {
          const r = el.querySelector('.hole__mouth')!.getBoundingClientRect()
          return { id: el.dataset.for, x: r.left + r.width / 2, y: r.top + r.height / 2 }
        })
        .filter((h) => h.y > 90 && h.y < H - 90)
      const last = seen.find((h) => h.id === latest.current.target) ?? { x: mid.x, y: mid.y }
      const rest = seen.filter((h) => h !== last)
      const way: Point[] = []
      for (let i = 0; i < 2 && rest.length; i++) {
        const from = way[0] ?? held
        const far = Math.min(W, H) * 0.3
        const good = rest.filter((h) => !way.includes(h) && Math.min(Math.hypot(h.x - from.x, h.y - from.y), Math.hypot(h.x - last.x, h.y - last.y)) > far)
        const any = good.length ? good : rest
        way.push(any[Math.floor(Math.random() * any.length)])
      }
      return [...way, last]
    }

    const frame = (now: number) => {
      // a hidden tab stops the clock instead of jumping ahead
      const dt = prev ? Math.min(50, now - prev) : 0
      prev = now
      if (caughtRef.current) {
        rabbit.style.opacity = '0'
        arrow.style.opacity = '0'
        name.classList.remove('is-on')
        crack.setAttribute('points', '')
        drawTrail(null)
        trailEl.setAttribute('points', '')
        return
      }
      raf = requestAnimationFrame(frame)
      if (hangRef.current === 'frozen') {
        // stopped dead, mid-leap and mid-glitch
        glitch(true)
        return
      }
      t += dt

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
        name.classList.add('is-on')
        jolt(1, mid, 42, 1100)
        rabbitSound.burst()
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
        jolt(2, start, 26, 750)
        // he skips: mid-glitch he's already further along
        const k = clamp(inOut(s / T.dash) + (broken ? 0.07 : 0), 0, 1)
        const p = bolt(start, cur, k, 5, 34)
        drawTrail(p)
        return put(p, full, Math.sin(k * 16) * 6)
      }
      s -= T.dash
      if (s < T.bite) {
        if (jolts < 3) rabbitSound.bite()
        jolt(3, cur, 40, 1000)
        const shake = Math.sin(s / 22) * 5
        putCursor({ x: cur.x + shake, y: cur.y }, shake * 2)
        drawTrail(cur)
        return put({ x: cur.x + shake, y: cur.y }, full, shake)
      }
      // got it: the page goes out from under both of them
      if (!dropping) {
        dropping = true
        dropAt = t
        rabbitSound.drop()
        name.classList.remove('is-on')
        trail = []
        trailEl.setAttribute('points', '')
        void latest.current.onDrop(latest.current.target, cur).then((down) => {
          if (!down) return
          stops = plan()
          hopAt = t
        })
      }
      if (!stops) {
        if (hangRef.current) {
          const { innerWidth: w, innerHeight: h } = window
          const wide = w >= 900 && w > h
          const to = { x: w * (wide ? 0.25 : 0.5) - face * 400 * full, y: h * (wide ? 0.5 : w < 560 ? 0.17 : 0.21) }
          // a leap, with the carrot, that never gets to finish
          const k = clamp((t - dropAt) / 660, 0, 1)
          held = {
            x: cur.x + (to.x - cur.x) * k,
            y: cur.y + (to.y - cur.y) * k - Math.sin(k * Math.PI) * 60,
          }
          putCursor(held, k * 30)
          return put(held, full, k * -15 * face)
        }
        return put(held, full, broken ? 3 : 0)
      }
      s = t - hopAt
      const leg = T.hop + T.crouch
      const n = Math.floor(s / leg)
      if (n < stops.length) {
        const to = stops[n]
        const from = n ? stops[n - 1] : null
        face = to.x < (from ?? held).x ? 1 : -1
        const a = from ? stand(from, face) : held
        const b = stand(to, face)
        const k = clamp((s - n * leg) / T.hop, 0, 1)
        const up = 70 + Math.hypot(b.x - a.x, b.y - a.y) * 0.28
        const big = full + (hopSize - full) * (n ? 1 : k)
        if (k >= 1 && landed <= n) {
          landed = n + 1
          rabbitSound.hop(n)
          latest.current.onLand(to.x, to.y, 1.1)
        }
        // he goes down with the floor when he lands
        const low = k >= 1 ? Math.sin(((s - n * leg - T.hop) / T.crouch) * Math.PI) * 46 : 0
        const p = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * up + low }
        // high, but never out of the picture
        p.y = Math.max(p.y, Math.min(b.y, 380 * big + 8))
        putCursor(p, Math.sin(k * 9) * 16)
        return put(p, big, (k - 0.5) * -24 * face * (k < 1 ? 1 : 0))
      }
      // and in
      const k = clamp((s - stops.length * leg) / T.sink, 0, 1)
      const hole = stops[stops.length - 1]
      const from = stand(hole, face)
      // headfirst: his nose goes to the middle of it, he tips up, and the rest follows
      if (k > 0.5 && !plunged) {
        plunged = true
        rabbitSound.plunge()
        latest.current.onPlunge(hole.x, hole.y)
      }
      const nose = inOut(clamp(k / 0.55, 0, 1))
      const gone = clamp((k - 0.35) / 0.65, 0, 1) ** 2
      const p = {
        x: from.x + (hole.x - from.x) * nose,
        y: from.y + (hole.y - from.y) * nose - Math.sin(nose * Math.PI) * 50,
      }
      arrow.style.setProperty('--shrink', String(1 - 0.96 * gone))
      putCursor(p, k * 120)
      put(p, hopSize * (1 - 0.97 * gone), -78 * face * nose)
      // the ripple crosses the whole site before they go down after him
      if (s >= stops.length * leg + T.sink + T.wake) {
        cancelAnimationFrame(raf)
        rabbit.style.opacity = '0'
        arrow.style.opacity = '0'
        latest.current.onDone()
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [outRef, caughtRef, hangRef])

  return (
    <div className="run" aria-hidden="true">
      <svg className="run__sky">
        <polyline className="run__trail" ref={trailRef} />
        <polyline className="run__crack" ref={crackRef} />
      </svg>
      {/* the name as Bonnie drew it */}
      <div className="run__name" ref={nameRef}>
        <svg viewBox="0 0 760 84">
          <path d={NAME_PATH} fillRule="evenodd" />
        </svg>
      </div>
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
      <Carrot ref={cursorRef} className="run__cursor" />
    </div>
  )
}
