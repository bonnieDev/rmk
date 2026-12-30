import type { ReactNode } from 'react'
import { Briefcase } from '../Briefcase'
import { useFloor } from '../Floor'
import { HeadMark } from '../HeadMark'
import './SheetMast.css'

interface SheetMastProps {
  /** Left side; defaults to the way home */
  left?: ReactNode
  /** Middle; defaults to "View from above" */
  nav?: ReactNode
  /** Right side: a quiet line of metadata */
  meta: ReactNode
}

/** The mark, cut into a solid slab at the head of every bar. It never shares it. */
export function MastMark({ taps }: { taps?: number }) {
  return (
    <span className="masthead__slab">
      <span className="masthead__mark">
        <HeadMark taps={taps} />
      </span>
    </span>
  )
}

/** The bar across the top of every sheet: solid, with the mark's slab flush in its corner. */
export function SheetMast({ left, nav, meta }: SheetMastProps) {
  const { back, backLabel, overview } = useFloor()
  return (
    <header className="masthead">
      <div className="masthead__left">
        {left ?? (
          // the mark stays on and says plainly where it goes
          <button type="button" className="masthead__back" onClick={back}>
            <MastMark />
            <span className="masthead__back-label">
              <span aria-hidden="true">← </span>Back <span className="masthead__back-to">to {backLabel}</span>
            </span>
          </button>
        )}
      </div>
      <nav className="masthead__nav" aria-label="Primary">
        {nav ?? (
          <button type="button" onClick={() => overview()}>
            <span className="masthead__long">View from </span>above
          </button>
        )}
      </nav>
      <div className="masthead__right">
        <p className="masthead__state">{meta}</p>
        <Briefcase />
      </div>
    </header>
  )
}
