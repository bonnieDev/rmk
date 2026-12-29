import { World, type WorldName } from '../World'
import './Glass.css'

/**
 * Lightwire's glass around a project's media: the project's own world in the rim, an
 * amber-lit edge outside and a cyan one inside. Goes first in a `.glass` box,
 * and never covers what's in it, so demos stay untouched. Decorative.
 */
export function GlassPanes({ world, seed, live }: { world: WorldName; seed: number; live: boolean }) {
  return (
    <span className="glass__panes" aria-hidden="true">
      <span className="glass__hole" />
      <World world={world} seed={seed} hole=".glass__hole" live={live} />
      <span className="glass__pane glass__pane--amber" />
      <span className="glass__pane glass__pane--cyan" />
    </span>
  )
}
