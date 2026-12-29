import { useEffect, useRef, useState, type RefObject } from 'react'
import { floor } from '../../content/floor'
import { Rabbit } from '../Rabbit'
import './JaggedRabbit.css'

interface Props {
  /** the visitor is choosing a project, and nothing is moving */
  armed: boolean
  /** true while the rabbit is up, so the floor ignores the press that wakes it */
  idleRef: RefObject<boolean>
  onChange: (idle: boolean) => void
}

/**
 * Lightwire's idle screen. Only where there is a choice to make (Home and the
 * floor), never on a page someone may be reading, or over an open description. Any input clears it, and that input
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
      timer = window.setTimeout(() => {
        // a description is open: someone may be reading it
        if (document.querySelector('.sheet.is-focus .case.is-open')) arm()
        else set(true)
      }, floor.idleMs)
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
        <Rabbit className="rabbit__svg" />
        <p className="rabbit__status">[IDLE_DETECTED: 18S // JAGGED_RABBIT_ACTIVE]</p>
        <p className="rabbit__hint">Move, tap or press any key to go back to choosing.</p>
      </div>
    </div>
  )
}
