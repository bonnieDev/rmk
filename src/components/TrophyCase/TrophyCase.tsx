import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { cases, type CaseSpec } from '../../content/cases'
import { projects, type Project } from '../../data/projects'
import { World } from '../World'
import { fullTitleOf } from '../ProjectMedia'
import './TrophyCase.css'

interface CaseProps {
  spec: CaseSpec
  live: boolean
  /** the project whose description a tap brought up, if any */
  openId: string | null
  onOpen: (id: string | null) => void
  /** Go: into the project */
  onPick: (id: string) => void
  eager?: boolean
}

/** a mouse crossing the page shouldn't set off every case on its way */
const HOVER_MS = 90

/**
 * One project behind glass: the picture in a lit world of its own, and a small plate
 * that says what it is. The whole case is one button into the project. Pointing at
 * it, or reaching it by keyboard, brings up the description and Go; a finger can't
 * point, so its first tap brings them up and the next one goes.
 */
export function Case({ spec, live, openId, onOpen, onPick, eager = false }: CaseProps) {
  const i = projects.findIndex((p) => p.id === spec.id)
  const [pointed, setPointed] = useState(false)
  const [focused, setFocused] = useState(false)
  const hoverRef = useRef(0)
  /** a finger came down on a case that wasn't showing its description yet */
  const firstTapRef = useRef(false)
  const caseRef = useRef<HTMLDivElement>(null)
  const tapped = openId === spec.id
  const showing = live && (pointed || focused || tapped)

  useEffect(() => () => window.clearTimeout(hoverRef.current), [])

  // Esc puts the description away first, whatever brought it up; the floor's own
  // Esc waits its turn. A tap anywhere else puts it away too (a scroll doesn't).
  useEffect(() => {
    if (!showing) return
    const away = () => {
      setPointed(false)
      setFocused(false)
      onOpen(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      away()
    }
    const onUp = (e: globalThis.PointerEvent) => {
      if (tapped && !caseRef.current?.contains(e.target as Node)) onOpen(null)
    }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('pointerup', onUp)
    }
  }, [showing, tapped, onOpen])

  const p = projects[i]
  if (!p) return null
  const tipId = `case-${p.id}`
  const point = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    window.clearTimeout(hoverRef.current)
    hoverRef.current = window.setTimeout(() => setPointed(true), HOVER_MS)
  }
  const unpoint = () => {
    window.clearTimeout(hoverRef.current)
    setPointed(false)
  }
  const press = () => {
    const first = firstTapRef.current
    firstTapRef.current = false
    if (first) return onOpen(p.id)
    unpoint()
    setFocused(false)
    onPick(p.id)
  }
  return (
    <div
      ref={caseRef}
      // is-open keeps Jagged Rabbit away while someone reads; a mouse left resting doesn't
      className={`case${spec.src ? '' : ' case--type'}${showing ? ' is-showing' : ''}${showing && !pointed ? ' is-open' : ''}`}
      data-case={p.id}
      onPointerEnter={point}
      onPointerLeave={unpoint}
    >
      <button
        type="button"
        className="case__open"
        aria-describedby={tipId}
        onPointerDown={(e) => {
          firstTapRef.current = e.pointerType === 'touch' && !showing
        }}
        onKeyDown={() => {
          firstTapRef.current = false
        }}
        onFocus={(e) => setFocused(e.currentTarget.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
        onClick={press}
      >
        <span className="case__stage">
          <span className="case__bay">
            {spec.src ? (
              <img
                src={spec.src}
                alt=""
                aria-hidden="true"
                style={spec.focus ? { objectPosition: spec.focus } : undefined}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
              />
            ) : (
              // no picture: its world is the picture, with the name in it
              <span className="case__word" aria-hidden="true">
                {p.title} {p.titleEm}
              </span>
            )}
          </span>
          {/* the page itself says all of this in words */}
          <span className="case__hud" aria-hidden="true">
            <span className="case__dot" />
            {String(i + 1).padStart(2, '0')} // {p.status.label}
          </span>
          <World world={spec.world} seed={i + 1} hole={spec.src ? '.case__bay' : undefined} gloss live={live} />
        </span>
        <span className="case__plate">
          <span className={`case__name${p.keepCase ? ' keep-case' : ''}`}>
            {fullTitleOf(p)}
          </span>
          <span className="visually-hidden">: </span>
          <span className="case__what">{p.what}</span>
        </span>
        {/* the same words are the button's description, below */}
        {showing && (
          <span className="case__card" aria-hidden="true">
            <span className={`case__name${p.keepCase ? ' keep-case' : ''}`}>{fullTitleOf(p)}</span>
            <span className="case__text">{p.tagline}</span>
            <span className="case__go">Go →</span>
          </span>
        )}
      </button>
      <span id={tipId} hidden>
        {p.tagline}
      </span>
      {/* a first tap only shows the description, so say that too */}
      <span className="visually-hidden" role="status">
        {tapped && showing ? `${p.tagline} Tap again to go.` : ''}
      </span>
    </div>
  )
}

/** One index group's shelves */
export function Shelves({
  group,
  labelledBy,
  ...rest
}: { group: Project['group']; labelledBy: string } & Omit<CaseProps, 'spec' | 'eager'>) {
  const own = cases.filter((c) => projects.find((p) => p.id === c.id)?.group === group)
  return (
    <ul className="shelves" aria-labelledby={labelledBy}>
      {own.map((c) => (
        <li key={c.id} className={`shelves__cell shelves__cell--${c.size}`}>
          <Case spec={c} {...rest} />
        </li>
      ))}
    </ul>
  )
}
