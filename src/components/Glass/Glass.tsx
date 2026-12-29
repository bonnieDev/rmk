import { Foil, type FoilName } from '../Foil'
import './Glass.css'

/**
 * Lightwire's glass around a project's media: holographic foil in the rim, an
 * amber-lit edge outside and a cyan one inside. Goes first in a `.glass` box,
 * and never covers what's in it, so demos stay untouched. Decorative.
 */
export function GlassPanes({ foil, seed, live }: { foil: FoilName; seed: number; live: boolean }) {
  return (
    <span className="glass__panes" aria-hidden="true">
      <span className="glass__hole" />
      <Foil foil={foil} seed={seed} hole=".glass__hole" live={live} />
      <span className="glass__pane glass__pane--amber" />
      <span className="glass__pane glass__pane--cyan" />
    </span>
  )
}
