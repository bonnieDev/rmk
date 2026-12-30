import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from 'react'
import { cases, lead } from '../../content/cases'
import { floor } from '../../content/floor'
import { paintHoles, type HolesPainter, type HoleSpot } from './holes'
import './RabbitHoles.css'

export interface HolesApi {
  /** tear them open; resolves when they're all there */
  open: (instant: boolean) => Promise<void>
  /** fall down one; resolves in the dark at the bottom */
  dive: (id: string) => Promise<void>
  /** scroll a hole into view */
  bring: (id: string) => void
  /** Jagged Rabbit lands (screen px): the floor dips under him and everything on it shifts */
  dip: (x: number, y: number, amount: number) => void
}

interface Props {
  ref: Ref<HolesApi>
  items: { id: string; label: string; what?: string }[]
  /** nothing is moving, so they can be chosen */
  ready: boolean
  /** the visitor asked them to stop turning */
  still: boolean
  onPick: (id: string) => void
}

const pictures = new Map([lead, ...cases].map((c) => [c.id, c]))
const TOP = 60
const BOTTOM = 96
const LABEL = 38

interface Placed extends HoleSpot {
  cell: number
}

/**
 * All of them on one screen where they fit; on a phone, two across and it
 * scrolls. Rows are staggered and the holes uneven, so it's never a grid.
 */
function place(ids: string[], W: number, H: number): { spots: Placed[]; height: number } {
  const n = ids.length
  const free = H - TOP - BOTTOM
  let rows = 1
  let size = 0
  for (let r = 2; r <= 8; r++) {
    const d = Math.min((W / Math.ceil(n / r)) * 0.84, free / r - LABEL)
    if (d > size) [rows, size] = [r, d]
  }
  const scrolls = size < 96
  if (scrolls) {
    rows = Math.ceil(n / (W < 560 ? 2 : W < 900 ? 4 : 6))
    size = Math.min((W / Math.ceil(n / rows)) * 0.8, 170)
  }
  const rowH = scrolls ? size + LABEL + 14 : free / rows
  const spots: Placed[] = []
  let i = 0
  for (let r = 0; r < rows; r++) {
    const count = Math.round(((r + 1) * n) / rows) - Math.round((r * n) / rows)
    const cell = W / Math.max(count, Math.ceil(n / rows))
    // short rows sit in the middle; full ones lean left, then right
    const slack = (W - cell * count) / 2
    const lean = (r % 2 ? 1 : -1) * cell * 0.05
    for (let c = 0; c < count; c++, i++) {
      const d = size * (0.86 + ((i * 5) % 8) * 0.02)
      const drop = Math.max(0, rowH - LABEL - d)
      const pic = pictures.get(ids[i])
      const [fx = 50, fy = 50] = (pic?.focus ?? '').match(/\d+/g)?.map(Number) ?? []
      spots.push({
        id: ids[i],
        x: slack + cell * (c + 0.5) + lean,
        y: TOP + r * rowH + d / 2 + drop * ((i * 3) % 5) / 4 * 0.9,
        // the torn edge sits a little inside its radius
        r: (d / 2) * 1.1,
        cell: cell * 0.94,
        src: pic?.src,
        focus: [fx / 100, fy / 100],
      })
    }
  }
  return { spots, height: scrolls ? TOP + rows * rowH + BOTTOM + (W <= 560 ? 48 : 0) : H }
}

/**
 * The view from above: the floor is all rabbit holes, one per project, each
 * swirling with its own picture. Every hole is a real button.
 */
export function RabbitHoles({ ref, items, ready, still, onPick }: Props) {
  const boxRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const painterRef = useRef<HolesPainter | null>(null)
  const [size, setSize] = useState(() => ({ w: document.documentElement.clientWidth, h: document.documentElement.clientHeight }))
  const [flat, setFlat] = useState(false)
  const ids = useMemo(() => items.map((s) => s.id), [items])
  const { spots, height } = useMemo(() => place(ids, size.w, size.h), [ids, size])
  /** what the picture is doing; the loop reads it every frame */
  const state = useRef({ open: 0, fall: undefined as { id: string; k: number; x: number; y: number } | undefined, still })
  const redraw = useRef(() => {})

  useEffect(() => {
    const onResize = () => {
      const { clientWidth: w, clientHeight: h } = document.documentElement
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useLayoutEffect(() => {
    // made here, not by React: a canvas that has given its WebGL back can't be used again
    const canvas = document.createElement('canvas')
    canvas.className = 'holes__picture'
    canvas.setAttribute('aria-hidden', 'true')
    const lost = () => {
      canvas.remove()
      setFlat(true)
    }
    canvas.addEventListener('webglcontextlost', lost)
    const painter = paintHoles(canvas, () => redraw.current())
    if (!painter) {
      setFlat(true)
      return undefined
    }
    fieldRef.current!.prepend(canvas)
    painterRef.current = painter
    let raf = 0
    let prev = 0
    let wasBent = false
    const paint = (dt: number) => {
      const top = boxRef.current?.scrollTop ?? 0
      painter.draw(dt, state.current.open, [top, top + window.innerHeight], state.current.fall)
      // the names ride the floor with their holes
      const resting = !painter.bent(0, 0)
      if (resting && !wasBent) return
      wasBent = !resting
      for (const el of boxRef.current?.querySelectorAll<HTMLElement>('.hole') ?? []) {
        const x = Number(el.dataset.x)
        const y = Number(el.dataset.y)
        const to = painter.bent(x, y)
        el.style.transform = to ? `translate(${to.x - x}px, ${to.y - y}px) rotate(${to.a}rad) scale(${to.s})` : ''
        el.style.opacity = to && to.o < 1 ? String(to.o) : ''
      }
    }
    const frame = (now: number) => {
      const dt = prev ? Math.min(50, now - prev) : 16
      prev = now
      if (!state.current.still || state.current.fall || painter.bent(0, 0)) paint(dt)
      raf = requestAnimationFrame(frame)
    }
    redraw.current = () => {
      if (state.current.still) paint(0)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.remove()
      painter.dispose()
      painterRef.current = null
    }
  }, [])

  useLayoutEffect(() => {
    painterRef.current?.layout(spots, size.w, height)
    redraw.current()
  }, [spots, size, height])

  useEffect(() => {
    state.current.still = still
    redraw.current()
  }, [still])

  const run = (ms: number, step: (k: number) => void) =>
    new Promise<void>((resolve) => {
      let start = 0
      const tick = (now: number) => {
        start ||= now
        const k = Math.min(1, (now - start) / ms)
        step(k)
        if (k < 1) requestAnimationFrame(tick)
        else resolve()
      }
      requestAnimationFrame(tick)
    })

  useImperativeHandle(ref, () => ({
    async open(instant) {
      if (instant) state.current.open = 1
      else
        await run(floor.timing.drop, (k) => {
          state.current.open = k
          redraw.current()
        })
      redraw.current()
    },
    async dive(id) {
      const box = boxRef.current!
      box.classList.add('is-diving')
      const { innerWidth: w, innerHeight: h } = window
      // the words and buttons over the floor go down it too
      const over = [...(box.closest('.floor')?.querySelectorAll<HTMLElement>('.floor__hint, .floor__hud') ?? [])].map((el) => {
        const r = el.getBoundingClientRect()
        el.classList.add('is-sucked')
        return { el, x: r.left + r.width / 2, y: r.top + r.height / 2 }
      })
      await run(floor.timing.dive, (k) => {
        state.current.fall = { id, k, x: w / 2, y: box.scrollTop + h / 2 }
        for (const { el, x, y } of over) {
          const to = painterRef.current?.bent(x, y + box.scrollTop)
          if (!to) continue
          el.style.translate = `${to.x - x}px ${to.y - box.scrollTop - y}px`
          el.style.rotate = `${to.a}rad`
          el.style.scale = String(to.s)
          el.style.opacity = String(to.o)
        }
        // the last of the way down is dark
        box.style.setProperty('--dark', String(Math.max(0, (k - 0.84) / 0.14)))
      })
      for (const { el } of over) {
        el.classList.remove('is-sucked')
        for (const p of ['translate', 'rotate', 'scale', 'opacity']) el.style.removeProperty(p)
      }
    },
    bring(id) {
      boxRef.current!.querySelector(`[data-for="${id}"]`)?.scrollIntoView({ block: 'center' })
    },
    dip(x, y, amount) {
      painterRef.current?.dip(x, y + boxRef.current!.scrollTop, amount)
    },
  }))

  const look = (id: string | null) => {
    painterRef.current?.look(id)
    redraw.current()
  }

  return (
    <div className={`holes${flat ? ' is-flat' : ''}`} ref={boxRef} onScroll={() => redraw.current()}>
      <div className="holes__field" ref={fieldRef} style={{ height }}>
        {items.map((s, i) => {
          const p = spots[i]
          return (
            <button
              key={s.id}
              type="button"
              className="hole floor__hit"
              data-for={s.id}
              data-x={p.x}
              data-y={p.y}
              disabled={!ready}
              aria-label={`${s.label}${s.what ? `: ${s.what}` : ''}`}
              style={{ left: p.x - p.cell / 2, top: p.y - p.r, width: p.cell }}
              onPointerEnter={() => look(s.id)}
              onPointerLeave={() => look(null)}
              onFocus={() => look(s.id)}
              onBlur={() => look(null)}
              onClick={() => onPick(s.id)}
            >
              <span
                className="hole__mouth"
                style={{ width: p.r * 2, height: p.r * 2, backgroundImage: flat && p.src ? `url(${p.src})` : undefined }}
              />
              <span className="hole__name">{s.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
