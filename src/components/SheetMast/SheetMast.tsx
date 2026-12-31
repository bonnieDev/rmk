import type { ReactNode } from 'react'
import { track } from '../../analytics'
import { Briefcase } from '../Briefcase'
import { useFloor } from '../Floor'
import { HeadMark } from '../HeadMark'
import { pendingIndex } from './pending'
import './SheetMast.css'

/** Which page the bar is on: About marks its own link as the current page */
export type MastPage = 'home' | 'about' | 'project'

interface SheetMastProps {
  page: MastPage
  /** Right side: a quiet line of metadata */
  meta: ReactNode
  /** Home only: the mark blinks each time it's tapped */
  taps?: number
  /** Home only: scroll within the page instead of going anywhere */
  onTop?: () => void
  onIndex?: () => void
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

/**
 * The bar across the top of every sheet, the same on every page (Bonnie,
 * 2026-12-30): the mark (Home), Index and About, then the page's metadata
 * and the briefcase.
 */
export function SheetMast({ page, meta, taps, onTop, onIndex }: SheetMastProps) {
  const { go } = useFloor()
  const home = () => {
    if (onTop) return onTop()
    track('nav_click', { section: 'home' })
    go('home')
  }
  const index = () => {
    if (onIndex) return onIndex()
    track('nav_click', { section: 'index' })
    pendingIndex.current = true
    go('home')
  }
  return (
    <header className="masthead">
      <div className="masthead__left">
        <button type="button" className="masthead__back" onClick={home}>
          <MastMark taps={taps} />
          <span className="visually-hidden">rmk.systems</span>
          <span className="visually-hidden">{page === 'home' ? ', back to top' : ', Home'}</span>
        </button>
      </div>
      <nav className="masthead__nav" aria-label="Primary">
        <button type="button" onClick={index}>
          Index
        </button>
        <button
          type="button"
          aria-current={page === 'about' ? 'page' : undefined}
          onClick={() => {
            track('nav_click', { section: 'about' })
            go('about')
          }}
        >
          About
        </button>
      </nav>
      <div className="masthead__right">
        <p className="masthead__state">{meta}</p>
        <Briefcase />
      </div>
    </header>
  )
}
