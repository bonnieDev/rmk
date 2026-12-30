import { useEffect, useId, useRef, useState } from 'react'
import { track } from '../../analytics'
import './Briefcase.css'

const LINKEDIN = 'https://www.linkedin.com/in/rmksystems'

/**
 * For whoever is hiring and has no time (Bonnie's original plan for the site):
 * a briefcase with a lightning bolt, in every header. Tap it for the résumé and
 * the mini portfolio. The portfolio PDF is made by scripts/portfolio-pdf.mjs.
 */
export function Briefcase() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const id = useId()

  // a press anywhere else closes it
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  return (
    <div
      ref={ref}
      className={`briefcase${open ? ' is-open' : ''}`}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        // Esc closes this first; the floor's own Esc waits for the next press
        e.stopPropagation()
        setOpen(false)
        buttonRef.current?.focus()
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false)
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="briefcase__button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 40 36" aria-hidden="true" focusable="false">
          <path className="briefcase__case" d="M13 9V2.5H27V9M2 9H38V33.5H2Z" />
          <path className="briefcase__bolt" d="M23.5 11.5L12.5 23H18.6L15.5 31.5L28 19.4H21.4Z" />
        </svg>
        <span className="briefcase__word">Hiring?</span>
      </button>
      <div className="briefcase__panel" id={id} hidden={!open}>
        <p className="briefcase__title">In a hurry? Grab these.</p>
        <a
          href="/bonnie-remeika-resume.pdf"
          target="_blank"
          rel="noopener"
          onClick={() => track('resume_open', { from: 'briefcase' })}
        >
          <strong>Résumé</strong>
          <span>PDF · 1 page</span>
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
        <a
          href="/bonnie-remeika-portfolio.pdf"
          target="_blank"
          rel="noopener"
          onClick={() => track('portfolio_open', { from: 'briefcase' })}
        >
          <strong>Mini portfolio</strong>
          <span>PDF · 8 pages</span>
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
        <a
          href={LINKEDIN}
          target="_blank"
          rel="me noreferrer"
          onClick={() => track('contact_click', { from: 'briefcase' })}
        >
          <strong>Message me</strong>
          <span>LinkedIn</span>
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  )
}
