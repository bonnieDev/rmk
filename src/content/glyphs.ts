import { projects } from '../data/projects'

/**
 * The Easter egg that runs through the whole site: every project hides one
 * picture and one character, in catalog order. Read in order they spell a
 * line of code. Never explain it on the site.
 *
 * Reordering projects keeps the message: it is spelled by position. Adding or
 * removing one changes how many characters are needed, so revisit MESSAGE.
 */
const MESSAGE = 'IDAREYOUTOCOMPETE();'

/** A project's character as code: "0x49" is ASCII for I */
export const codeOf = (id: string): string | null => {
  const c = MESSAGE[projects.findIndex((p) => p.id === id)]
  return c ? `0x${c.charCodeAt(0).toString(16).toUpperCase()}` : null
}

/** Line drawings on a 64 × 64 grid. `dot` is the one amber point in each. */
export const glyphs: Record<string, { d: string; dot: [number, number] }> = {
  // a strand of DNA
  'aether-command': {
    d: 'M20 6C20 22 44 22 44 32S20 42 20 58M44 6C44 22 20 22 20 32S44 42 44 58M22 12H42M27 19H37M22 32H42M27 45H37M22 52H42',
    dot: [32, 25.5],
  },
  // a strange attractor's two wings
  'bare-metal': {
    d: 'M32 32C24 14 6 16 6 31S24 50 32 32C40 14 58 16 58 31S40 50 32 32M32 32C25 21 13 22 13 31S25 42 32 32C39 21 51 22 51 31S39 42 32 32',
    dot: [20, 31.5],
  },
  // a television
  snbn: {
    d: 'M6 20H58V54H6ZM20 6L32 20L44 6M12 26H44V48H12ZM14 54V60M50 54V60M22 32V34M34 32V34M20 40Q28 46 36 40',
    dot: [51, 30],
  },
  // a leaf
  'lil-swaps': {
    d: 'M12 52C8 26 24 10 54 10C56 40 38 56 12 52ZM6 58L42 22M22 42V28M22 42H36M31 33V22M31 33H43',
    dot: [48, 16],
  },
  // the ghoul
  otherly: {
    d: 'M14 56V28A18 18 0 0 1 50 28V56L44 50L38 56L32 50L26 56L20 50ZM26 38Q32 44 38 38M25 26V30',
    dot: [39, 28],
  },
  // a bulb with a wire in it
  flyli: {
    d: 'M24 44C16 38 13 32 13 25A19 19 0 0 1 51 25C51 32 48 38 40 44V50H24ZM26 56H38M24 44H40M27 44V30L32 36L37 30V44',
    dot: [32, 22],
  },
  // a poster with a registration mark on it
  'velvet-risograph': {
    d: 'M14 6H50V58H14ZM32 18A10 10 0 1 1 32 38A10 10 0 1 1 32 18M32 12V44M20 28H44M20 50H44',
    dot: [32, 28],
  },
  // a keyhole
  'camel-symbolic-airlock': {
    d: 'M32 6A26 26 0 1 1 32 58A26 26 0 1 1 32 6M27 34A8 8 0 1 1 37 34L41 48H23Z',
    dot: [32, 27.5],
  },
  // a flower
  'kinedic-bloom': {
    d: 'M32 26C22 18 24 6 32 6S42 18 32 26M38 32C46 22 58 24 58 32S46 42 38 32M32 38C42 46 40 58 32 58S22 46 32 38M26 32C18 42 6 40 6 32S18 22 26 32M32 26A6 6 0 1 1 32 38A6 6 0 1 1 32 26',
    dot: [32, 32],
  },
  // a ball, bouncing away
  'bounce-cal': {
    d: 'M4 54H60M6 54C8 14 24 14 27 54C29 28 40 28 42 54C43 42 48 40 50 46',
    dot: [53, 40],
  },
  // a diamond
  'kinedic-tripwire': {
    d: 'M18 12H46L58 26L32 56L6 26ZM6 26H58M18 12L24 26L32 56L40 26L46 12M24 26L32 12L40 26',
    dot: [32, 33],
  },
  // an open book
  'tech-literacy-translated': {
    d: 'M32 18C24 10 14 10 6 12V50C14 48 24 48 32 56C40 48 50 48 58 50V12C50 10 40 10 32 18V56M13 22Q20 21 25 25M13 31Q20 30 25 34M39 34Q44 30 51 31',
    dot: [45, 23],
  },
  // a cipher ring
  'digital-decoder': {
    d: 'M32 6A26 26 0 1 1 32 58A26 26 0 1 1 32 6M32 18A14 14 0 1 1 32 46A14 14 0 1 1 32 18M32 6V18M50.4 13.6L41.9 22.1M58 32H46M50.4 50.4L41.9 41.9M32 58V46M13.6 50.4L22.1 41.9M6 32H18M13.6 13.6L22.1 22.1',
    dot: [41.2, 9.8],
  },
  // a skull
  'skull-and-beau': {
    d: 'M20 46C8 40 8 8 32 8S56 40 44 46V56H20ZM28 56V49M36 56V49M18 30A5 5 0 1 1 28 30A5 5 0 1 1 18 30M30 41L32 37L34 41Z',
    dot: [41, 30],
  },
  // a cat
  'kitty-n-pip': {
    d: 'M10 8L22 18H42L54 8V36C54 48 44 56 32 56S10 48 10 36ZM23 30V34M28 43Q30 46 32 43Q34 46 36 43M4 38L16 40M4 47L16 45M60 38L48 40M60 47L48 45',
    dot: [41, 32],
  },
  // a cherry with a lit fuse
  'cher-bomba': {
    d: 'M20 34A12 12 0 1 1 20 58A12 12 0 1 1 20 34M46 32A10 10 0 1 1 46 52A10 10 0 1 1 46 32M20 34C22 20 30 12 42 8C40 18 42 26 46 32M13 46A7 7 0 0 1 18 40',
    dot: [47, 7],
  },
  // a rabbit
  'bunny-anarchy': {
    d: 'M24 30C14 18 14 4 20 4S30 16 29 28M35 28C34 16 38 4 44 4S50 18 40 30M29 28H35M24 30C14 34 12 58 32 58S50 34 40 30M25 41V45M29 51L32 49L35 51',
    dot: [39, 43],
  },
  // a drop, landing
  'kinedic-drop': {
    d: 'M32 4C40 16 44 22 44 28A12 12 0 0 1 20 28C20 22 24 16 32 4ZM22 48A10 3 0 0 0 42 48A10 3 0 0 0 22 48M8 50C12 62 52 62 56 50',
    dot: [32, 29],
  },
  // three inks, overlapping
  'color-dance': {
    d: 'M32 8A15 15 0 1 1 32 38A15 15 0 1 1 32 8M22 26A15 15 0 1 1 22 56A15 15 0 1 1 22 26M42 26A15 15 0 1 1 42 56A15 15 0 1 1 42 26',
    dot: [32, 34],
  },
  // headphones
  'listening-room': {
    d: 'M10 42V32A22 22 0 0 1 54 32V42M6 40H16V56H6ZM48 40H58V56H48ZM25 40V48M39 40V48',
    dot: [32, 44],
  },
  // a snowflake
  frostbyte: {
    d: 'M32 6V58M9.5 19L54.5 45M9.5 45L54.5 19M26 11L32 17L38 11M26 53L32 47L38 53M10.8 27.2L19 25L16.8 16.8M47.2 47.2L45 39L53.2 36.8M16.8 47.2L19 39L10.8 36.8M53.2 27.2L45 25L47.2 16.8',
    dot: [32, 32],
  },
}
