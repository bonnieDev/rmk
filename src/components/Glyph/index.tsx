import { codeOf, glyphs } from '../../content/glyphs'
import './Glyph.css'

function Glyph({ id }: { id: string }) {
  const g = glyphs[id]
  if (!g) return null
  return (
    <svg className="glyph" viewBox="0 0 64 64" aria-hidden="true">
      <path d={g.d} />
      <circle cx={g.dot[0]} cy={g.dot[1]} r="2.6" />
    </svg>
  )
}

/** The glimpse between two pages: one soft fade in and out, never a strobe */
export function GlyphGlimpse({ id, onDone }: { id: string; onDone: () => void }) {
  return (
    <div className="glimpse" aria-hidden="true" onAnimationEnd={onDone}>
      <Glyph id={id} />
    </div>
  )
}

/**
 * The same one, holding still at the very end of the project, with its
 * character. Real text, so nobody needs to catch the glimpse to play.
 */
export function GlyphMark({ id }: { id: string }) {
  const code = codeOf(id)
  if (!code) return null
  return (
    <p className="glyph-mark">
      <Glyph id={id} />
      {code}
    </p>
  )
}
