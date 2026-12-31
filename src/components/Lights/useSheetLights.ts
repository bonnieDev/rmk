import { useEffect, type RefObject } from 'react'

/** Go out again when they leave the screen, so they light up every time */
const TILES = '.case'
/** Light up once and stay on: text to read, and demos in use */
const ONCE = '.row, .entry__media, .portrait'

/**
 * Flyli: things switch on as they scroll into view.
 *
 * Only what starts off screen is ever dimmed (`data-lit="0"`), so a sheet
 * never lands dark, and anything this misses is simply lit. Reduced motion
 * skips it all: everything is on from the start.
 */
export function useSheetLights(ref: RefObject<HTMLElement | null>, live: boolean) {
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>('.sheet__scroll')
    if (!live || !root) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const els = [...root.querySelectorAll<HTMLElement>(`${TILES}, ${ONCE}`)]
    const seen = new Set<Element>()
    const onEntries = (entries: IntersectionObserverEntry[], io: IntersectionObserver) => {
      // a few arriving together come on one after another
      let n = 0
      for (const e of entries) {
        const el = e.target as HTMLElement
        const first = !seen.has(el)
        seen.add(el)
        if (e.isIntersecting) {
          if (el.dataset.lit === '0') {
            el.style.setProperty('--lit-delay', `${Math.min(n++, 6) * 90}ms`)
            el.dataset.lit = '1'
          }
          if (!el.matches(TILES)) io.unobserve(el)
        } else if (first || el.matches(TILES)) {
          el.dataset.lit = '0'
        }
      }
    }
    // text and demos: on screen, clear of the 72px bar and a little way up from the bottom
    const once = new IntersectionObserver(onEntries, { root, rootMargin: '-72px 0px -8% 0px', threshold: 0.1 })
    // trophy cases: just before they come up from the bottom, so they arrive already warming up
    const tiles = new IntersectionObserver(onEntries, { root, rootMargin: '-72px 0px 12% 0px', threshold: 0 })
    els.forEach((el) => (el.matches(TILES) ? tiles : once).observe(el))
    return () => {
      once.disconnect()
      tiles.disconnect()
      els.forEach((el) => {
        delete el.dataset.lit
        el.style.removeProperty('--lit-delay')
      })
    }
  }, [ref, live])
}
