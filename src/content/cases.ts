import type { FoilName } from '../components/Foil'

/**
 * The trophy case on Home. Bonnie edits this file; TrophyCase only reads it.
 * One entry per project, in the same order as projects.ts. Neighbours on a
 * shelf share a foil, so the light changes shelf by shelf.
 *
 * size: how much of the shelf it takes (6 = all of it, 3 = half, 2 = a third)
 * foil: rays, ice, dots, wire, tiles, rings or weave
 * src:  the picture; leave it out and the name itself goes on the foil
 * focus: CSS object-position that keeps the subject in the crop
 */
export interface CaseSpec {
  id: string
  size: 2 | 3 | 4 | 6
  foil: FoilName
  src?: string
  focus?: string
}

/** The big one beside the headline */
export const lead: CaseSpec = {
  id: 'aether-command',
  size: 6,
  foil: 'rays',
  src: '/projects/aether-command/ghost-still-2.jpg',
}

export const cases: CaseSpec[] = [
  // complex interfaces
  { id: 'lil-swaps', size: 3, foil: 'tiles', src: '/projects/lil-swaps/lil-swaps-ui-vision.jpg' },
  { id: 'otherly', size: 3, foil: 'tiles', src: '/projects/skull-and-beau/ghoul-arrives.jpg', focus: '55% 50%' },
  { id: 'camel-symbolic-airlock', size: 6, foil: 'ice', src: '/projects/camel-symbolic-airlock/logo.jpg' },
  // accessibility
  { id: 'kinedic-bloom', size: 3, foil: 'dots' },
  { id: 'bounce-cal', size: 3, foil: 'dots', src: '/projects/bounce-cal/bounce-cal-bounce.jpg' },
  { id: 'kinedic-tripwire', size: 6, foil: 'wire', src: '/projects/kinedic-tripwire/heist.jpg' },
  { id: 'tech-literacy-translated', size: 2, foil: 'weave', src: '/projects/tech-literacy-translated/cover.jpg', focus: '50% 20%' },
  { id: 'digital-decoder', size: 4, foil: 'weave', src: '/projects/cases/digital-decoder.jpg', focus: '50% 0%' },
  // creative work
  { id: 'skull-and-beau', size: 3, foil: 'rings', src: '/projects/cases/skull-live.jpg', focus: '50% 40%' },
  { id: 'kitty-n-pip', size: 3, foil: 'rings', src: '/projects/kitty-n-pip/portrait.jpg', focus: '50% 85%' },
  { id: 'cher-bomba', size: 6, foil: 'rays', src: '/projects/cases/cher-bomba.jpg' },
  { id: 'bunny-anarchy', size: 3, foil: 'ice', src: '/projects/bunny-anarchy/hero.jpg' },
  { id: 'kinedic-drop', size: 3, foil: 'ice', src: '/projects/cases/kinedic-drop.jpg' },
  { id: 'color-dance', size: 6, foil: 'dots', src: '/projects/cases/color-dance.jpg', focus: '50% 0%' },
  { id: 'listening-room', size: 3, foil: 'wire' },
  { id: 'frostbyte', size: 3, foil: 'wire' },
]

/** A project's page keeps the foil its case has on Home */
export const foilOf = (id: string): FoilName => [lead, ...cases].find((c) => c.id === id)?.foil ?? 'rays'
