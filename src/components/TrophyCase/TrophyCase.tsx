import type { KeyboardEvent } from 'react'
import { cases, type CaseSpec } from '../../content/cases'
import { projects, type Project } from '../../data/projects'
import { World } from '../World'
import { fullTitleOf } from '../ProjectMedia'
import './TrophyCase.css'

interface CaseProps {
  spec: CaseSpec
  live: boolean
  /** the project whose description is showing, if any */
  openId: string | null
  onOpen: (id: string | null) => void
  /** Go: into the project */
  onPick: (id: string, from: HTMLElement) => void
  onHover?: (p: Project | null) => void
  eager?: boolean
}

/**
 * One project behind glass: the picture in a lit world of its own, and a small plate
 * that says what it is. The case is a button named by its plate: it brings up
 * the description, and Go inside that opens the project.
 */
export function Case({ spec, live, openId, onOpen, onPick, onHover, eager = false }: CaseProps) {
  const i = projects.findIndex((p) => p.id === spec.id)
  const p = projects[i]
  if (!p) return null
  const open = openId === p.id
  const panelId = `case-${p.id}`
  // Esc closes the description first; the floor's own Esc waits its turn
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Escape' || !open) return
    e.stopPropagation()
    e.currentTarget.querySelector<HTMLElement>('.case__open')?.focus()
    onOpen(null)
  }
  return (
    <div
      className={`case${spec.src ? '' : ' case--type'}${open ? ' is-open' : ''}`}
      data-case={p.id}
      onKeyDown={onKeyDown}
      onMouseEnter={() => onHover?.(p)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(p)}
      onBlur={() => onHover?.(null)}
    >
      <button
        type="button"
        className="case__open"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => onOpen(open ? null : p.id)}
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
      </button>
      {open && (
        <div className="case__card" id={panelId}>
          <p className={`case__name${p.keepCase ? ' keep-case' : ''}`} aria-hidden="true">
            {fullTitleOf(p)}
          </p>
          <p className="case__text">{p.tagline}</p>
          <button
            type="button"
            className="case__go"
            aria-label={`Go to ${fullTitleOf(p)}`}
            onClick={(e) => onPick(p.id, e.currentTarget)}
          >
            Go <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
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
