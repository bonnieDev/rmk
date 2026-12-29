import { useEffect, useRef, useState, type RefObject } from 'react'
import { floor } from '../../content/floor'
import './JaggedRabbit.css'

/** The rabbit, cut into facets. Each one steps through three states. */
const FACETS = [
  '146,58 114,40 100,6',
  '146,58 100,6 130,24',
  '158,52 140,20 142,0',
  '158,52 142,0 164,22',
  '142,62 158,52 150,88',
  '158,52 178,62 150,88',
  '178,62 187,76 173,90',
  '178,62 173,90 150,88',
  '142,62 150,88 108,76',
  '150,88 150,116 108,76',
  '108,76 150,116 88,104',
  '108,76 62,70 88,104',
  '62,70 30,98 88,104',
  '30,98 46,134 88,104',
  '46,134 102,132 88,104',
  '102,132 150,116 88,104',
  '30,98 14,84 4,96 14,110',
  '150,116 190,128 180,138 134,121',
  '46,134 14,158 28,162 78,133',
]

interface Props {
  /** the visitor is choosing between sheets, and nothing is moving */
  armed: boolean
  /** true while the rabbit is up, so the floor ignores the press that wakes it */
  idleRef: RefObject<boolean>
  onChange: (idle: boolean) => void
}

/**
 * Lightwire's idle screen. Only where there is a choice to make (the floor),
 * never on a page someone may be reading. Any input clears it, and that input
 * does nothing else, so nobody opens a sheet they couldn't see.
 */
export function JaggedRabbit({ armed, idleRef, onChange }: Props) {
  const [idle, setIdle] = useState(false)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    if (!armed) return undefined
    let timer = 0
    let wakeTimer = 0
    let at: { x: number; y: number } | null = null
    let swallowKeyUp = false

    const set = (v: boolean) => {
      if (idleRef.current === v) return
      idleRef.current = v
      setIdle(v)
      onChangeRef.current(v)
    }
    const arm = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => set(true), floor.idleMs)
    }
    const wake = () => {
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
      if (!idleRef.current) arm()
      else if (!first && e.pointerType === 'mouse') wake()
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
    window.addEventListener('pointerdown', arm, true)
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
      window.removeEventListener('pointerdown', arm, true)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('keyup', onKeyUp, true)
      window.removeEventListener('wheel', onWheel)
    }
  }, [armed, idleRef])

  if (!idle) return null
  // hidden from screen readers: the floor's live region says it in words
  return (
    <div className="rabbit" aria-hidden="true">
      <div className="rabbit__frame">
        <svg className="rabbit__svg" viewBox="0 -4 194 170">
          {FACETS.map((points, i) => (
            <polygon key={points} points={points} data-state={i % 3} />
          ))}
        </svg>
        <p className="rabbit__status">[IDLE_DETECTED: 18S // JAGGED_RABBIT_ACTIVE]</p>
        <p className="rabbit__hint">Move, tap or press any key to go back to choosing.</p>
      </div>
    </div>
  )
}
