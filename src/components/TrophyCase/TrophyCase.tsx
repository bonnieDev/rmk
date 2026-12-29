import { cases, type CaseSpec } from '../../content/cases'
import { projects, type Project } from '../../data/projects'
import { Foil } from '../Foil'
import { fullTitleOf } from '../ProjectMedia'
import './TrophyCase.css'

interface CaseProps {
  spec: CaseSpec
  live: boolean
  onPick: (id: string, from: HTMLElement) => void
  onHover?: (p: Project | null) => void
  eager?: boolean
}

/**
 * One project behind glass: the picture on holographic foil, and a small plate
 * that says what it is. The whole case is a button named by its plate.
 */
export function Case({ spec, live, onPick, onHover, eager = false }: CaseProps) {
  const i = projects.findIndex((p) => p.id === spec.id)
  const p = projects[i]
  if (!p) return null
  return (
    <button
      type="button"
      className={`case${spec.src ? '' : ' case--type'}`}
      onClick={(e) => onPick(p.id, e.currentTarget)}
      onMouseEnter={() => onHover?.(p)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(p)}
      onBlur={() => onHover?.(null)}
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
            // no picture: the name is the picture
            <span className="case__word" aria-hidden="true">
              {p.title} {p.titleEm}
            </span>
          )}
        </span>
        <Foil foil={spec.foil} seed={i + 1} hole=".case__bay" gloss={Boolean(spec.src)} live={live} />
      </span>
      <span className="case__plate">
        <span className="case__name">
          {fullTitleOf(p)}
        </span>
        <span className="visually-hidden">: </span>
        <span className="case__what">{p.what}</span>
      </span>
    </button>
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
