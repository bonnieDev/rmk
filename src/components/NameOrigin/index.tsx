import { useEffect, useRef } from 'react'
import './NameOrigin.css'

/**
 * Where RMK comes from. The consonants MKRMKMKR hold three words, and the
 * vowels slide in as you scroll: MAKE, REMAKE, MAKER. It moves only with the
 * scroll, never on its own; under reduced motion it is already open.
 */
const WORDS = ['MAKE', 'REMAKE', 'MAKER']
const isVowel = (c: string) => c === 'A' || c === 'E'

export function NameOrigin({ live }: { live: boolean }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const scroller = el?.closest<HTMLElement>('.sheet__scroll')
    if (!el || !scroller || !live) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let frame = 0
    const measure = () => {
      frame = 0
      const box = el.getBoundingClientRect()
      const h = scroller.clientHeight
      // closed as it comes in at the bottom, open by the time it's mid-screen
      const p = (h * 0.88 - (box.top + box.height / 2)) / (h * 0.42)
      WORDS.forEach((_, i) => {
        const t = Math.min(1, Math.max(0, p * 1.9 - i * 0.45))
        el.style.setProperty(`--open-${i}`, (1 - (1 - t) ** 3).toFixed(3))
      })
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(measure)
    }
    measure()
    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [live])

  return (
    <section className="record-section origin" aria-labelledby="origin-title">
      <p className="label">The name</p>
      <h2 className="visually-hidden" id="origin-title">
        MKRMKMKR: make, remake, maker
      </h2>
      <div className="origin__line" ref={ref} aria-hidden="true">
        {WORDS.map((word, w) => (
          <span className={`origin__word origin__word--${w}`} key={word}>
            {word.split('').map((c, i) => (
              <span key={i} className={isVowel(c) ? 'origin__vowel' : undefined}>
                {c}
              </span>
            ))}
          </span>
        ))}
      </div>
      <div className="origin__story">
        <p>
          My last name is spelled Remeika. You say it “Remika.” When I was a kid, my dad told me it meant “to make and
          remake.”
        </p>
        <p>Take out the vowels and you get RMK. I’ve been living up to it ever since.</p>
      </div>
    </section>
  )
}
