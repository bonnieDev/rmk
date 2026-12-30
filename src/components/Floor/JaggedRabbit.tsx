import { useEffect, useRef, useState, type RefObject } from 'react'
import { floor } from '../../content/floor'
import { Rabbit } from '../Rabbit'
import { Carrot, growCarrot } from './Carrot'
import { RabbitRun, type Hang, type Point } from './RabbitRun'
import { hush, rabbitSound } from './rabbitSound'
import './JaggedRabbit.css'

interface Props {
  /** the visitor is choosing a project, and nothing is moving */
  armed: boolean
  /** true while the rabbit is up, so the floor ignores the press that wakes it */
  idleRef: RefObject<boolean>
  onChange: (idle: false | Idle) => void
  /** which project he'll take them to */
  pick: () => string
  onDrop: (id: string, at: Point) => Promise<boolean>
  /** halfway down, being told what happened: presses belong to the page there, not to him */
  hangRef: RefObject<Hang>
  onLand: (x: number, y: number, amount: number) => void
  /** the page ripples */
  onJolt: (x: number, y: number, push: number, ms: number) => void
  /** the last jump, in */
  onPlunge: (x: number, y: number) => void
  onGrab: (id: string) => void
}

/** 'count': the cursor is turning into a carrot. 'run': he comes and gets you. 'still': he's only there, looking back */
export type Idle = 'count' | 'run' | 'still'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The countdown: each second the cursor is a little more carrot */
function Bait({ at }: { at: Point }) {
  const [left, setLeft] = useState(floor.countdown)
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    document.documentElement.classList.add('is-bait')
    let raf = 0
    let start = 0
    const frame = (now: number) => {
      if (!ref.current) return
      start ||= now
      const s = (now - start) / 1000
      const step = Math.min(floor.countdown - 1, Math.floor(s))
      // it jumps ahead at the top of each second, then holds
      const k = Math.min(1, (s - step) / 0.35)
      growCarrot(ref.current, Math.min(1, (step + 1 - (1 - k) ** 3) / floor.countdown))
      setLeft(floor.countdown - step)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('is-bait')
    }
  }, [])
  useEffect(() => rabbitSound.tick(left), [left])
  const x = Math.min(Math.max(at.x, 24), window.innerWidth - 24)
  const y = Math.min(Math.max(at.y, 24), window.innerHeight - 24)
  return (
    <div
      className={`bait${x < 80 ? ' is-left' : ''}${y < 60 ? ' is-top' : ''}`}
      style={{ transform: `translate(${x}px, ${y}px)` }}
      aria-hidden="true"
    >
      <Carrot ref={ref} className="bait__carrot" />
      <span className="bait__count">{left}</span>
    </div>
  )
}

/**
 * The idle screen. Only where there is a choice to make (Home and the
 * floor), never on a page someone may be reading, or over an open description.
 * The cursor counts down and grows into a carrot; he runs out, bites it and
 * takes the visitor down a rabbit hole into a project. A press,
 * a key or the wheel gets away from him at any point, and does nothing else.
 * Whoever got away twice, uses a keyboard or asked for reduced motion gets the
 * still picture instead: it never takes anyone anywhere.
 */
export function JaggedRabbit({ armed, idleRef, onChange, pick, hangRef, onDrop, onLand, onJolt, onPlunge, onGrab }: Props) {
  const [idle, setIdle] = useState<false | Idle>(false)
  const [run, setRun] = useState<{ cursor: Point; id: string } | null>(null)
  const outRef = useRef(false)
  const caughtRef = useRef(false)
  const escapesRef = useRef(0)
  /** where the pointer last was, and whether the keyboard was used since */
  const lastRef = useRef<{ at: Point | null; keys: boolean }>({ at: null, keys: false })
  const pickRef = useRef(pick)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
    pickRef.current = pick
  })

  useEffect(() => {
    if (!armed) return undefined
    let timer = 0
    let wakeTimer = 0
    let at: { x: number; y: number } | null = null
    let swallowKeyUp = false

    let mode: false | Idle = false
    const set = (v: false | Idle) => {
      if (mode === v) return
      mode = v
      // while it's only counting, a press still does what it always does
      idleRef.current = v === 'run' || v === 'still'
      if (v === 'run') {
        outRef.current = false
        caughtRef.current = false
      }
      if (v === 'count') {
        const { innerWidth: w, innerHeight: h } = window
        setRun({ cursor: lastRef.current.at ?? { x: w * 0.72, y: h * 0.6 }, id: pickRef.current() })
      }
      setIdle(v)
      onChangeRef.current(v)
    }
    const arm = () => {
      window.clearTimeout(timer)
      if (mode === 'count') set(false)
      // a description is open: someone may be reading it
      const busy = () => document.hidden || document.querySelector('.sheet.is-focus :is(.case, .briefcase).is-open')
      const count = floor.countdown * 1000
      timer = window.setTimeout(() => {
        if (busy()) return arm()
        const still = reducedMotion() || lastRef.current.keys || escapesRef.current > 1
        if (!still) set('count')
        timer = window.setTimeout(() => (busy() ? arm() : set(still ? 'still' : 'run')), count)
      }, floor.idleMs - count)
    }
    /** got away: he lets go at once */
    const escape = () => {
      if (mode !== 'run' || caughtRef.current) return
      caughtRef.current = true
      hush()
      escapesRef.current += 1
    }
    const wake = () => {
      escape()
      window.clearTimeout(wakeTimer)
      set(false)
      arm()
    }

    const onMove = (e: PointerEvent) => {
      if (hangRef.current === 'frozen') return
      // browsers keep sending "moves" for a mouse at rest when things change
      // under it; only a real change of place counts
      const far = at ? Math.hypot(e.clientX - at.x, e.clientY - at.y) : 0
      if (at && far <= 4) return
      const first = !at
      at = { x: e.clientX, y: e.clientY }
      if (!idleRef.current) lastRef.current = { at, keys: first && lastRef.current.keys }
      // once he's out, moving the mouse doesn't shake him off
      if (mode === 'run' && outRef.current) return
      if (!idleRef.current) arm()
      else if (!first && e.pointerType === 'mouse') wake()
    }
    const onDown = (e: PointerEvent) => {
      if (hangRef.current === 'frozen') return
      escape()
      if (!idleRef.current) lastRef.current = { at: { x: e.clientX, y: e.clientY }, keys: false }
      arm()
    }
    // the whole press lands on the rabbit, then it clears
    const onUp = () => {
      if (hangRef.current === 'frozen') return
      if (!idleRef.current) return arm()
      window.clearTimeout(wakeTimer)
      wakeTimer = window.setTimeout(wake, 350)
    }
    const onKey = (e: KeyboardEvent) => {
      if (hangRef.current === 'frozen') return
      if (idleRef.current && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        e.stopImmediatePropagation()
        swallowKeyUp = true
      }
      lastRef.current.keys = true
      wake()
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (!swallowKeyUp) return
      swallowKeyUp = false
      e.preventDefault()
    }
    const onWheel = () => {
      if (hangRef.current !== 'frozen') wake()
    }

    arm()
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('keyup', onKeyUp, true)
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(wakeTimer)
      set(false)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('keyup', onKeyUp, true)
      window.removeEventListener('wheel', onWheel)
    }
  }, [armed, idleRef, hangRef])

  if (!idle) return null
  if (idle === 'count' && run) return <Bait at={run.cursor} />
  if (idle === 'run' && run)
    return (
      <RabbitRun
        cursor={run.cursor}
        target={run.id}
        outRef={outRef}
        caughtRef={caughtRef}
        hangRef={hangRef}
        onDrop={onDrop}
        onLand={onLand}
        onJolt={onJolt}
        onPlunge={onPlunge}
        onDone={() => onGrab(run.id)}
      />
    )
  // hidden from screen readers: the floor's live region says it in words
  return (
    <div className="rabbit" aria-hidden="true">
      <Rabbit className="rabbit__svg" named blinks />
      <p className="rabbit__hint">Move, tap or press any key to go back to choosing.</p>
    </div>
  )
}
