import { useEffect, useRef } from 'react'
import { floor } from '../../content/floor'
import './Limbo.css'

/** Scraps of the floor falling with them: left %, resting top %, size, turn */
const SCRAPS = [
  [4, 12, 1.1, 14], [13, 74, 0.7, -30], [22, 38, 0.5, 60], [31, 90, 1.2, 8], [38, 8, 0.6, -18],
  [47, 60, 0.4, 40], [55, 94, 0.8, -50], [63, 20, 0.5, 24], [70, 82, 1, -12], [79, 6, 0.9, 48],
  [86, 52, 0.6, -36], [94, 28, 1.2, 18], [92, 88, 0.8, 70], [3, 48, 0.6, -64],
]

/** Behind Jagged Rabbit: the dark, and pieces of the floor slowing down until they hang there too */
export function LimboDark({ leaving }: { leaving: boolean }) {
  return (
    <div className={`limbo__dark${leaving ? ' is-leaving' : ''}`} aria-hidden="true">
      {SCRAPS.map(([x, y, size, turn], i) => (
        <svg
          key={x + y}
          viewBox="0 0 100 100"
          style={{ left: `${x}%`, top: `${y}%`, width: size * 64, rotate: `${turn}deg`, animationDelay: `${(i % 5) * 60}ms` }}
        >
          <polygon points={i % 2 ? '8,30 46,4 60,34 96,40 62,62 54,96 34,64' : '4,52 40,40 52,6 64,44 94,58 48,66 30,94'} />
        </svg>
      ))}
    </div>
  )
}

interface Props {
  onDrop: () => void
  onUp: () => void
}

/**
 * Between floors (Bonnie): the first time Jagged Rabbit takes someone, the
 * fall stops halfway and says what just happened, and who he is. It waits for
 * them; nobody is hurried through reading.
 */
export function Limbo({ onDrop, onUp }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.querySelector('h2')?.focus({ preventScroll: true })
  }, [])
  return (
    <div
      className="limbo"
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="limbo-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onUp()
        }
        // only the two buttons are reachable until one of them is chosen
        if (e.key === 'Tab') {
          const [first, last] = ref.current!.querySelectorAll('button')
          const on = document.activeElement
          if (e.shiftKey ? on !== last : on === last) {
            e.preventDefault()
            ;(e.shiftKey ? last : first).focus()
          }
        }
      }}
    >
      <div className="limbo__text">
        <h2 id="limbo-title" tabIndex={-1}>
          This is what just happened to you.
        </h2>
        <p>You held still for {floor.idleMs / 1000} seconds. Your cursor turned into a carrot. Jagged Rabbit noticed.</p>
        <h3>Who’s Jagged Rabbit?</h3>
        <p>
          The one in the corner of every page here. Glitches, can’t sit still, and won’t let you do it either. Stop
          moving, and Jagged Rabbit takes you somewhere you haven’t been.
        </p>
        <div className="limbo__ways">
          <button type="button" className="pill limbo__go" onClick={onDrop}>
            Keep falling
          </button>
          <button type="button" className="pill" onClick={onUp}>
            Take me back up
          </button>
        </div>
      </div>
    </div>
  )
}
