import type { WorldName } from '../components/World'

/**
 * The trophy case on Home. Bonnie edits this file; TrophyCase only reads it.
 * One entry per project, in the same order as projects.ts.
 *
 * size:  how much of the shelf it takes (6 = all of it, 3 = half, 2 = a third)
 * world: the place it lives in, each with its own light source. Never use one
 *        twice; they're drawn in src/components/World/worlds.ts
 * src:  the picture; leave it out and its world is the picture, with the name in it
 * focus: CSS object-position that keeps the subject in the crop
 */
export interface CaseSpec {
  id: string
  size: 2 | 3 | 4 | 6
  world: WorldName
  src?: string
  focus?: string
}

/** The big one beside the headline */
export const lead: CaseSpec = {
  id: 'aether-command',
  size: 6,
  world: 'orbit',
  src: '/projects/aether-command/ghost-still-2.jpg',
}

export const cases: CaseSpec[] = [
  // complex interfaces
  { id: 'bare-metal', size: 6, world: 'loft', src: '/projects/bare-metal/monad-steel.jpg', focus: '50% 42%' },
  { id: 'snbn', size: 6, world: 'broadcast', src: '/projects/snbn/cover.jpg', focus: '50% 45%' },
  { id: 'lil-swaps', size: 3, world: 'canopy', src: '/projects/lil-swaps/lil-swaps-ui-vision.jpg' },
  { id: 'otherly', size: 3, world: 'scan', src: '/projects/otherly/collections.jpg', focus: '50% 100%' },
  { id: 'camel-symbolic-airlock', size: 6, world: 'forge', src: '/projects/camel-symbolic-airlock/logo.jpg' },
  // themes
  { id: 'flyli', size: 6, world: 'filament', src: '/projects/flyli/cover.jpg' },
  { id: 'velvet-risograph', size: 6, world: 'riso', src: '/projects/velvet-risograph/cover.jpg' },
  // accessibility
  { id: 'kinedic-bloom', size: 3, world: 'crown' },
  { id: 'bounce-cal', size: 3, world: 'concrete', src: '/projects/bounce-cal/bounce-cal-bounce.jpg' },
  { id: 'kinedic-tripwire', size: 6, world: 'laser', src: '/projects/kinedic-tripwire/heist.jpg' },
  { id: 'tech-literacy-translated', size: 2, world: 'washi', src: '/projects/tech-literacy-translated/cover.jpg', focus: '50% 20%' },
  { id: 'digital-decoder', size: 4, world: 'gold', src: '/projects/cases/digital-decoder.jpg', focus: '50% 0%' },
  // creative work
  { id: 'skull-and-beau', size: 3, world: 'marquee', src: '/projects/cases/skull-live.jpg', focus: '50% 40%' },
  { id: 'kitty-n-pip', size: 3, world: 'sticker', src: '/projects/kitty-n-pip/portrait.jpg', focus: '50% 85%' },
  { id: 'cher-bomba', size: 6, world: 'projector', src: '/projects/cases/cher-bomba.jpg' },
  { id: 'bunny-anarchy', size: 3, world: 'neon', src: '/projects/bunny-anarchy/hero.jpg' },
  { id: 'kinedic-drop', size: 3, world: 'glass', src: '/projects/cases/kinedic-drop.jpg' },
  { id: 'color-dance', size: 6, world: 'prism', src: '/projects/cases/color-dance.jpg', focus: '50% 0%' },
  { id: 'listening-room', size: 3, world: 'rings' },
  { id: 'frostbyte', size: 3, world: 'ice' },
]

/** A project's page keeps the world its case has on Home */
export const worldOf = (id: string): WorldName => [lead, ...cases].find((c) => c.id === id)?.world ?? 'orbit'
