import { useEffect, useRef, useState, type RefObject } from 'react'
import { floor } from '../../content/floor'
import { Rabbit } from '../Rabbit'
import { RabbitRun, type Point } from './RabbitRun'
import './JaggedRabbit.css'

interface Props {
  /** the visitor is choosing a project, and nothing is moving */
  armed: boolean
  /** true while the rabbit is up, so the floor ignores the press that wakes it */
  idleRef: RefObject<boolean>
  onChange: (idle: false | Idle) => void
  /** he got the cursor: which project he drags it into, and where its case is */
  pick: () => { id: string; el: () => Element | null }
  onGrab: (id: string) => void
}

/** 'run': he comes and gets you. 'still': he's only there, looking back */
export type Idle = 'run' | 'still'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The idle screen. Only where there is a choice to make (Home and the
 * floor), never on a page someone may be reading, or over an open description.
 * He runs out, grabs the cursor and takes the visitor down a rabbit hole into a project. A press,
 * a key or the wheel gets away from him at any point, and does nothing else.
 * Whoever got away twice, uses a keyboard or asked for reduced motion gets the
 * still picture instead: it never takes anyone anywhere.
 */
export function JaggedRabbit({ armed, idleRef, onChange, pick, onGrab }: Props) {
  const [idle, setIdle] = useState<false | Idle>(false)
  const [run, setRun] = useState<{ cursor: Point | null; id: string; el: () => Element | null } | null>(null)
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
      idleRef.current = Boolean(v)
      if (v === 'run') {
        outRef.current = false
        caughtRef.current = false
        setRun({ cursor: lastRef.current.at, ...pickRef.current() })
      }
      setIdle(v)
      onChangeRef.current(v)
    }
    const arm = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        // a description is open: someone may be reading it
        if (document.hidden || document.querySelector('.sheet.is-focus .case.is-open')) arm()
        else set(reducedMotion() || lastRef.current.keys || escapesRef.current > 1 ? 'still' : 'run')
      }, floor.idleMs)
    }
    /** got away: he lets go at once */
    const escape = () => {
      if (mode !== 'run' || caughtRef.current) return
      caughtRef.current = true
      escapesRef.current += 1
    }
    const wake = () => {
      escape()
      window.clearTimeout(wakeTimer)
      set(false)
      arm()
    }

    const onMove = (e: PointerEvent) => {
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
      escape()
      if (!idleRef.current) lastRef.current = { at: { x: e.clientX, y: e.clientY }, keys: false }
      arm()
    }
    // the whole press lands on the rabbit, then it clears
    const onUp = () => {
      if (!idleRef.current) return arm()
      window.clearTimeout(wakeTimer)
      wakeTimer = window.setTimeout(wake, 350)
    }
    const onKey = (e: KeyboardEvent) => {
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
    const onWheel = () => wake()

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
  }, [armed, idleRef])

  if (!idle) return null
  if (idle === 'run' && run)
    return (
      <RabbitRun
        cursor={run.cursor}
        target={run.el}
        outRef={outRef}
        caughtRef={caughtRef}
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
