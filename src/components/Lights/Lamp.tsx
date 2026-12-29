import { useEffect, useRef } from 'react'
import './Lights.css'

/** The mouse has been still this long: the lamp goes out */
const REST_MS = 2500
/** How much of the gap to the finger it closes each frame */
const FOLLOW = 0.2

/**
 * Harelight: a pool of amber light that follows a finger or the mouse over a
 * sheet. Decorative: it takes no input, and there is none under reduced motion.
 */
export function Lamp() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!el) return undefined
    let raf = 0
    let rest = 0
    let on = false
    let x = 0
    let y = 0
    let tx = 0
    let ty = 0

    const place = () => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    const step = () => {
      x += (tx - x) * FOLLOW
      y += (ty - y) * FOLLOW
      place()
      raf = Math.hypot(tx - x, ty - y) > 0.5 ? requestAnimationFrame(step) : 0
    }
    const off = () => {
      on = false
      el.classList.remove('is-on')
    }
    const to = (nx: number, ny: number) => {
      if (still.matches) return
      tx = nx
      ty = ny
      window.clearTimeout(rest)
      if (!on) {
        // comes on where the finger is, not where it last went out
        on = true
        x = nx
        y = ny
        place()
        el.classList.add('is-on')
      }
      if (!raf) raf = requestAnimationFrame(step)
    }

    const onMouse = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      to(e.clientX, e.clientY)
      rest = window.setTimeout(off, REST_MS)
    }
    // touch events, not pointer ones: those stop as soon as a scroll starts
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length === 1) to(e.touches[0].clientX, e.touches[0].clientY)
      else off()
    }

    window.addEventListener('pointermove', onMouse, { passive: true })
    window.addEventListener('touchstart', onTouch, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })
    window.addEventListener('touchend', off, { passive: true })
    window.addEventListener('touchcancel', off, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(rest)
      window.removeEventListener('pointermove', onMouse)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('touchend', off)
      window.removeEventListener('touchcancel', off)
    }
  }, [])

  return <div ref={ref} className="lamp" aria-hidden="true" />
}
