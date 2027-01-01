import { useEffect, useRef } from 'react'
import { floor } from '../../content/floor'
import { SoundButton } from './SoundButton'
import './Limbo.css'

/** Scraps of the floor falling with them: left %, resting top %, size, turn */
const SCRAPS = [
  [4, 12, 1.1, 14], [13, 74, 0.7, -30], [22, 38, 0.5, 60], [31, 90, 1.2, 8], [38, 8, 0.6, -18],
  [47, 60, 0.4, 40], [55, 94, 0.8, -50], [63, 20, 0.5, 24], [70, 82, 1, -12], [79, 6, 0.9, 48],
  [86, 52, 0.6, -36], [94, 28, 1.2, 18], [92, 88, 0.8, 70], [3, 48, 0.6, -64],
]

/** Under the falling page: the dark, and pieces of the floor shooting past, until everything stops dead */
export function LimboDark({ stage }: { stage: 'fall' | 'frozen' | 'leave' }) {
  return (
    <div className={`limbo__dark is-${stage}`} aria-hidden="true">
      {SCRAPS.map(([x, y, size, turn], i) => (
        <svg key={x + y} viewBox="0 0 100 420" style={{ left: `${x}%`, top: `${y}%`, width: size * 64, animationDelay: `${(i % 5) * -40}ms` }}>
          {/* where it just was */}
          <path className="limbo__streak" d="M22 110V400M50 124V330M78 104V270" />
          <polygon
            transform={`rotate(${turn} 50 50)`}
            points={i % 2 ? '8,30 46,4 60,34 96,40 62,62 54,96 34,64' : '4,52 40,40 52,6 64,44 94,58 48,66 30,94'}
          />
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
 * fall freezes halfway, like someone hit pause, and says what just happened,
 * who Jagged Rabbit is and the rules of the game. It waits for them; nobody is
 * hurried through reading.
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
        // only these buttons are reachable until they've chosen a way
        if (e.key === 'Tab') {
          const all = ref.current!.querySelectorAll('button')
          const first = all[0]
          const last = all[all.length - 1]
          const on = document.activeElement
          if (e.shiftKey ? on !== last : on === last) {
            e.preventDefault()
            ;(e.shiftKey ? last : first).focus()
          }
        }
      }}
    >
      <div className="limbo__text">
        <p className="limbo__clock" aria-hidden="true">
          <svg viewBox="0 0 14 16">
            <path d="M0 0H5V16H0ZM9 0H14V16H9Z" />
          </svg>
          00:{floor.idleMs / 1000}
        </p>
        <p className="label">FUN IN ANY ACCENT!</p>
        <h2 id="limbo-title" tabIndex={-1}>
          Don’t let your cursor carrot.
        </h2>
        <p>You held still too long, your cursor sprouted greens, and Jagged Rabbit smelled dinner.</p>
        <h3>Who’s Jagged Rabbit?</h3>
        <p>The corner-edge glitch with Felix eyes and zero impulse control around root vegetables.</p>
        <ul>
          <li>
            <strong>{floor.idleMs / 1000}s still:</strong> Carrot armed.
          </li>
          <li>
            <strong>Flick early:</strong> You keep your skin.
          </li>
          <li>
            <strong>Stay put:</strong> Down the hole to somewhere you haven’t been.
          </li>
        </ul>
        <div className="limbo__ways">
          <button type="button" className="pill limbo__go" onClick={onDrop}>
            Keep falling
          </button>
          <button type="button" className="pill" onClick={onUp}>
            Take me back up
          </button>
          <SoundButton />
        </div>
      </div>
    </div>
  )
}
