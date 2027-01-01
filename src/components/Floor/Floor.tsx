import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import { floor } from '../../content/floor'
import { JaggedRabbit } from './JaggedRabbit'
import { Limbo, LimboDark } from './Limbo'
import type { Hang } from './RabbitRun'
import { hush, rabbitSound } from './rabbitSound'
import { SoundButton } from './SoundButton'
import { Warp, type WarpApi } from './Warp'
import { RabbitHoles, type HolesApi } from './RabbitHoles'
import { glyphs } from '../../content/glyphs'
import { GlyphGlimpse } from '../Glyph'
import './Floor.css'

/** sessionStorage: they sent Jagged Rabbit away for this visit */
const RABBIT_OFF = 'rmk-rabbit-off'

export interface FloorSheet {
  id: string
  /** its name: on its hole, and read out on landing */
  label: string
  /** what it is, in plain words, read out with its hole */
  what?: string
  /** live: this sheet is the one in focus, so it can run video and demos */
  render: (live: boolean) => ReactNode
}

interface FloorApi {
  /** Go to a sheet: straight there from a page, down its hole from above */
  go: (id: string) => void
  /** The view from above: the floor drops out and the rabbit holes are there */
  overview: () => void
  /**
   * Back to the sheet you came from. Inside the site it is the browser's
   * back, so the two never disagree; arriving from outside, it's the Index
   * (and never leaves the site).
   */
  back: () => void
  /** where back goes, e.g. "Kitty & Pip" or "Index" */
  backLabel: string
}

/** What each history entry remembers: how deep in the site, and the sheet before it */
interface FloorHistory {
  rmkDepth: number
  rmkPrev: string | null
}
const floorHistory = (): FloorHistory | null => {
  const st = window.history.state as Partial<FloorHistory> | null
  return st && typeof st.rmkDepth === 'number' ? (st as FloorHistory) : null
}

const FloorContext = createContext<FloorApi>({ go: () => {}, overview: () => {}, back: () => {}, backLabel: 'Index' })
export const useFloor = () => useContext(FloorContext)

interface FloorProps {
  sheets: FloorSheet[]
  /** A sheet was reached: on load, down a hole, or by back/forward */
  onLand?: (id: string, byRabbit?: boolean) => void
  /** The visitor opened the view from above */
  onOverview?: (from: string) => void
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Old and new addresses: #aether-command, #work-aether-command, #about, #resume, #index */
function fromHash(hash: string, ids: string[]): { id: string; anchor?: string } {
  const h = decodeURIComponent(hash.replace(/^#/, ''))
  if (!h) return { id: 'home' }
  if (h === 'index') return { id: 'home', anchor: 'index' }
  if (h === 'resume' || h === 'record') return { id: 'about', anchor: 'resume' }
  // Flyli was Lightwire, Harelight, then Litsteel; old links still land
  const id = h.replace(/^work-/, '').replace(/^(lightwire|harelight|litsteel)$/, 'flyli')
  return ids.includes(id) ? { id } : { id: 'home' }
}

/** Refresh always goes back to Home (Bonnie). A link to a project, opened fresh, still lands there */
const refreshed = () =>
  (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload'

const hashFor = (id: string) => (id === 'home' ? location.pathname + location.search : `#${id}`)

/**
 * One page at a time, and under them all, the rabbit holes
 * (docs/FLOOR-CAMERA.md).
 */
export function Floor({ sheets, onLand, onOverview }: FloorProps) {
  const ids = useMemo(() => sheets.map((s) => s.id), [sheets])
  const [start] = useState(() => fromHash(refreshed() ? '' : location.hash, ids))
  const [focusId, setFocusId] = useState<string | null>(start.id)
  /** the sheet on the stage; it stays there while the next one is on its way */
  const [shownId, setShownId] = useState(start.id)
  const [up, setUp] = useState(false)
  const [flying, setFlying] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [lastId, setLastId] = useState(start.id)
  const lastIdRef = useRef(start.id)
  const [backTo, setBackTo] = useState<string | null>(null)
  const [still, setStill] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const holesRef = useRef<HolesApi>(null)
  const warpRef = useRef<WarpApi>(null)
  const focusRef = useRef<string | null>(start.id)
  /** the hole to focus as soon as they can be chosen */
  const hitFocusRef = useRef<string | null>(null)
  const upRef = useRef(false)
  const busyRef = useRef(false)
  /** the project whose hidden glyph is passing by, mid-step */
  const [glimpse, setGlimpse] = useState<string | null>(null)
  /** the idle screen is up */
  const idleRef = useRef(false)
  /** Jagged Rabbit is dragging the visitor in: not a project they chose */
  const grabbedRef = useRef(false)
  /** the stop halfway down, the first time he takes them: on the way, stopped dead, or falling on */
  const [limbo, setLimbo] = useState<false | 'fall' | 'frozen' | 'leave'>(false)
  const [told, setTold] = useState(false)
  /** they said "Take me back up": Jagged Rabbit leaves them alone for the rest of the visit */
  const [rabbitOff, setRabbitOff] = useState(() => {
    try {
      return sessionStorage.getItem(RABBIT_OFF) === '1'
    } catch {
      return false
    }
  })
  /** going back up: the spot on the page, and the thing in focus, they were taken from */
  const restoreRef = useRef<{ id: string; top: number; focus: HTMLElement | null } | null>(null)
  const hangRef = useRef<Hang>(false)
  const toldRef = useRef(false)
  const answerRef = useRef<(down: boolean) => void>(() => {})
  /** projects seen or already dragged into this visit, so he goes somewhere new */
  const seenRef = useRef(new Set<string>())
  /** after arriving, move keyboard focus to the new sheet's heading */
  const landedRef = useRef(false)
  const onLandRef = useRef(onLand)
  const onOverviewRef = useRef(onOverview)
  onLandRef.current = onLand
  onOverviewRef.current = onOverview

  const labelOf = useCallback((id: string) => sheets.find((s) => s.id === id), [sheets])
  const sheetEl = (id: string) => stageRef.current?.querySelector<HTMLElement>(`[data-sheet="${id}"]`)

  /** Put a sheet on the stage, at its top */
  const show = (id: string) => {
    flushSync(() => setShownId(id))
    const scroller = sheetEl(id)?.querySelector<HTMLElement>('.sheet__scroll')
    const back = restoreRef.current?.id === id ? restoreRef.current : null
    if (scroller) scroller.scrollTop = back ? back.top : 0
  }

  /** Reduced motion: a short cross-fade straight to the end */
  const fadeTo = async (swap: () => void) => {
    const box = stageRef.current!.parentElement!
    const out = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' })
    await out.finished
    swap()
    const into = box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 })
    out.cancel()
    await into.finished
  }

  /** Straight in: this page comes forward and fades, the next one settles */
  const stepTo = async (id: string) => {
    const stage = stageRef.current!
    const { stepOut, stepIn } = floor.timing
    const out = stage.animate(
      [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(1.05)' },
      ],
      { duration: stepOut, easing: 'ease-in', fill: 'forwards' },
    )
    await out.finished
    show(id)
    const into = stage.animate(
      [
        { opacity: 0, transform: 'scale(0.965)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: stepIn, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
    )
    out.cancel()
    await into.finished
  }

  /** Out of the bottom of a rabbit hole: it's already dark, so the new page just rises */
  const surface = async (id: string) => {
    // both at once, or the page they left shows for a moment
    flushSync(() => {
      setUp(false)
      setShownId(id)
    })
    show(id)
    await stageRef.current!.animate(
      [
        { opacity: 0, transform: 'scale(0.72)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: floor.timing.surface, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
    ).finished
  }

  /**
   * The floor drops out: the page dips where it was hit, then falls away, and
   * the holes tear open underneath.
   */
  const dropOut = async (at: { x: number; y: number }, pause?: () => Promise<boolean>) => {
    const stage = stageRef.current!
    const { clientWidth: w, clientHeight: h } = stage
    stage.classList.add('is-leaving')
    const lean = (at.x / w - 0.5) * 10
    const nod = (0.5 - at.y / h) * 10
    const origin = `${at.x}px ${at.y}px`
    const from = 'perspective(1100px)'
    const away = stage.animate(
      [
        { transform: `${from} translateZ(0) rotateX(0deg) rotateY(0deg)`, transformOrigin: origin, offset: 0, easing: 'cubic-bezier(.2,.8,.3,1)' },
        { transform: `${from} translateZ(-130px) rotateX(${nod}deg) rotateY(${lean}deg)`, transformOrigin: origin, offset: 0.16, easing: 'ease-in-out' },
        { transform: `${from} translateZ(24px) rotateX(${-nod * 0.3}deg) rotateY(${-lean * 0.3}deg)`, transformOrigin: origin, offset: 0.34, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: `${from} translateY(${h * 0.2}px) translateZ(-5200px) rotateX(${nod * 5 + 24}deg) rotateY(${lean * 5}deg)`, transformOrigin: origin, offset: 1 },
      ],
      { duration: floor.timing.drop, fill: 'forwards' },
    )
    if (pause) {
      // halfway down, everything stops dead
      await new Promise<void>((resolve) => {
        // on the rabbit's clock (a slow frame waits), so they stop at the same instant
        away.pause()
        let prev = performance.now()
        let t = 0
        const tick = (now: number) => {
          t += Math.max(0, Math.min(50, now - prev))
          prev = now
          away.currentTime = Math.min(t, floor.timing.drop * 0.76)
          if (t >= floor.timing.drop * 0.76) resolve()
          else requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
      const down = await pause()
      if (!down) {
        stage.classList.remove('is-leaving')
        away.cancel()
        return false
      }
      away.play()
    }
    await Promise.all([away.finished, holesRef.current!.open(false)])
    stage.classList.remove('is-leaving')
    away.cancel()
    return true
  }

  const land = useCallback(
    (id: string, history: 'push' | 'none') => {
      focusRef.current = id
      upRef.current = false
      busyRef.current = false
      landedRef.current = true
      setFocusId(id)
      const prev = lastIdRef.current
      lastIdRef.current = id
      setLastId(id)
      setUp(false)
      setFlying(false)
      seenRef.current.add(id)
      const byRabbit = grabbedRef.current
      grabbedRef.current = false
      setAnnounce(byRabbit ? `Down the rabbit hole. You are in ${labelOf(id)?.label}. Back returns you.` : (labelOf(id)?.label ?? ''))
      if (history === 'push' && prev !== id) {
        try {
          const entry: FloorHistory = { rmkDepth: (floorHistory()?.rmkDepth ?? 0) + 1, rmkPrev: prev }
          window.history.pushState(entry, '', hashFor(id))
        } catch {
          /* file:// and sandboxed frames */
        }
        setBackTo(prev)
      } else if (history === 'none') {
        // back / forward: the entry knows where it came from
        setBackTo(floorHistory()?.rmkPrev ?? null)
      }
      onLandRef.current?.(id, byRabbit)
    },
    [labelOf],
  )

  const go = useCallback(
    async (toId: string, history: 'push' | 'none' = 'push') => {
      if (busyRef.current || !ids.includes(toId)) return
      if (toId === focusRef.current && !upRef.current) return
      busyRef.current = true
      setFlying(true)
      setFocusId(null)
      focusRef.current = null
      if (reducedMotion()) {
        await fadeTo(() => {
          flushSync(() => setUp(false))
          show(toId)
        })
      } else if (upRef.current) {
        // Home isn't a hole: it's back up on top
        if (toId !== 'home') {
          rabbitSound.down(floor.timing.dive)
          await holesRef.current?.dive(toId)
          rabbitSound.arrive()
        }
        await surface(toId)
      } else {
        setGlimpse(toId)
        await stepTo(toId)
      }
      land(toId, history)
    },
    [land, ids],
  )

  /** Everything stops, and the page says what just happened. Resolves false if they'd rather go back up */
  const freeze = async () => {
    // the rabbit may have been stopped on the way down; then there's nothing to explain
    if (!idleRef.current) {
      setLimbo('leave')
      return true
    }
    toldRef.current = true
    hangRef.current = 'frozen'
    warpRef.current?.freeze(true)
    hush()
    setLimbo('frozen')
    const down = await new Promise<boolean>((resolve) => {
      answerRef.current = resolve
      setTold(true)
    })
    setTold(false)
    warpRef.current?.freeze(false)
    hangRef.current = false
    if (down) {
      setLimbo('leave')
      rabbitSound.drop()
    }
    return down
  }

  const goRef = useRef(go)
  goRef.current = go

  /** The visitor asks for the view from above, or Jagged Rabbit does it to them */
  const overview = useCallback(async (rabbit?: { id: string; x: number; y: number }) => {
    if (busyRef.current) return false
    if (upRef.current) {
      if (rabbit) holesRef.current?.bring(rabbit.id)
      return true
    }
    // the first time he takes them (this visit), the fall stops halfway to say so
    const tell = Boolean(rabbit) && !toldRef.current
    busyRef.current = true
    const fromId = focusRef.current ?? 'home'
    const from = {
      id: fromId,
      top: sheetEl(fromId)?.querySelector<HTMLElement>('.sheet__scroll')?.scrollTop ?? 0,
      focus: document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null,
    }
    focusRef.current = null
    upRef.current = true
    flushSync(() => {
      // with the rabbit it all counts as one place, so he isn't interrupted
      if (!rabbit) setFlying(true)
      setUp(true)
      setFocusId(null)
      if (tell) setLimbo('fall')
    })
    if (rabbit) holesRef.current?.bring(rabbit.id)
    // keep the keyboard where it was: on the project you came from
    else hitFocusRef.current = fromId
    if (reducedMotion()) {
      void holesRef.current?.open(true)
      await stageRef.current!.parentElement!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 }).finished
    } else {
      const at = rabbit ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 }
      if (tell) {
        hangRef.current = 'fall'
        // a ripple to be caught in the middle of
        warpRef.current?.warp(window.innerWidth / 2, window.innerHeight * 0.72, 24, 1500)
      }
      const down = await dropOut(at, tell ? freeze : undefined)
      hangRef.current = false
      setLimbo(false)
      if (!down) {
        busyRef.current = false
        grabbedRef.current = false
        // hold on to the press until the rabbit's gone, so it isn't also an answer to it
        hangRef.current = 'frozen'
        // back to what they were looking at, and he doesn't come again this visit
        setRabbitOff(true)
        try {
          sessionStorage.setItem(RABBIT_OFF, '1')
        } catch {
          /* private mode: off until they leave the page */
        }
        restoreRef.current = from
        await goRef.current(fromId)
        hangRef.current = false
        setAnnounce('Back where you were. Jagged Rabbit won’t come back this visit.')
        return false
      }
    }
    busyRef.current = false
    setFlying(false)
    if (rabbit) return true
    setAnnounce('View from above. The floor is all rabbit holes, one for each project; choose one to fall in.')
    onOverviewRef.current?.(fromId)
    return true
  }, [])

  // first paint: land on the address's sheet with no flight
  useLayoutEffect(() => {
    // coming back from another page keeps the trail; a fresh arrival or a refresh starts one
    const known = refreshed() ? null : floorHistory()
    if (known) setBackTo(known.rmkPrev)
    else {
      try {
        window.history.replaceState(
          { rmkDepth: 0, rmkPrev: null } satisfies FloorHistory,
          '',
          refreshed() ? location.pathname + location.search : undefined,
        )
      } catch {
        /* file:// and sandboxed frames */
      }
    }
    if (start.anchor) {
      const el = document.getElementById(start.anchor)
      const scroller = el?.closest<HTMLElement>('.sheet__scroll')
      if (el && scroller) scroller.scrollTop = el.offsetTop - 80
    }
    onLandRef.current?.(start.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // after a flight, the heading of the new sheet takes keyboard focus
  useEffect(() => {
    if (!landedRef.current || !focusId) return
    landedRef.current = false
    const back = restoreRef.current?.id === focusId ? restoreRef.current : null
    restoreRef.current = null
    // back up from the rabbit: to what they had in focus, else the page's heading
    const to = back?.focus?.isConnected ? back.focus : sheetEl(focusId)?.querySelector<HTMLElement>('h1')
    to?.focus({ preventScroll: true })
  }, [focusId])

  // back / forward go between addresses
  useEffect(() => {
    const onPop = () => {
      const { id } = fromHash(location.hash, ids)
      go(id, 'none')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [go, ids])

  // Esc: home ↔ view from above
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || busyRef.current) return
      if (upRef.current) void go(lastId)
      else void overview()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, overview, lastId])

  const backLabel = labelOf(backTo ?? 'home')?.label ?? 'Index'
  const api = useMemo<FloorApi>(
    () => ({
      go: (id) => void go(id),
      overview: () => void overview(),
      back: () => {
        if ((floorHistory()?.rmkDepth ?? 0) > 0) window.history.back()
        else void go('home')
      },
      backLabel,
    }),
    [go, overview, backLabel],
  )
  /** Somewhere they haven't been, if there's anywhere left */
  const pickWorld = () => {
    const all = ids.filter((id) => id !== 'home' && id !== 'about')
    const fresh = all.filter((id) => !seenRef.current.has(id))
    const from = fresh.length ? fresh : all
    return from[Math.floor(Math.random() * from.length)]
  }
  const resting = up && !flying && !limbo

  // The holes can only be chosen while resting, so focus waits for them. Focusing on the next frame raced React's commit and left
  // keyboard users on <body> (WCAG 2.4.3).
  useEffect(() => {
    if (!resting || !hitFocusRef.current) return
    const id = hitFocusRef.current
    hitFocusRef.current = null
    document.querySelector<HTMLElement>(`.floor [data-for="${id}"]`)?.focus({ preventScroll: true })
  }, [resting])
  const last = labelOf(lastId)
  /** everything but Home, which is up on top */
  const holes = useMemo(() => sheets.filter((s) => s.id !== 'home'), [sheets])

  return (
    <FloorContext.Provider value={api}>
      <div className={['floor', up ? 'is-up' : '', limbo === 'frozen' ? 'is-frozen' : '', flying ? 'is-flying' : ''].filter(Boolean).join(' ')}>
        {up ? (
          <RabbitHoles ref={holesRef} items={holes} ready={resting} still={still || reducedMotion()} onPick={(id) => void go(id)} />
        ) : null}
        {limbo ? <LimboDark stage={limbo} /> : null}
        <div
          className="floor__stage"
          ref={stageRef}
          // the stage never scrolls; focus moves can try to, so undo it
          onScroll={(e) => {
            e.currentTarget.scrollTop = 0
            e.currentTarget.scrollLeft = 0
          }}
        >
          {sheets.map((s) => {
            const focused = s.id === focusId
            return (
              <article
                key={s.id}
                className={`sheet${focused ? ' is-focus' : ''}${s.id === shownId ? ' is-shown' : ''}`}
                data-sheet={s.id}
                inert={!focused}
                aria-hidden={focused ? undefined : true}
              >
                <div className="sheet__scroll">{s.render(focused)}</div>
              </article>
            )
          })}
        </div>

        {glimpse && glyphs[glimpse] ? (
          <GlyphGlimpse key={glimpse} id={glimpse} onDone={() => setGlimpse(null)} />
        ) : null}

        <p className="floor__hint" aria-hidden="true">
          Every hole is a project · <em>pick one and fall in</em>
        </p>
        <div className="floor__hud" role="group" aria-label="View from above" inert={!resting}>
          <button type="button" className="pill" data-for="home" onClick={() => void go('home')}>
            <span className="floor__dot" aria-hidden="true" /> Index
          </button>
          {last && lastId !== 'home' ? (
            <button type="button" className="pill" onClick={() => void go(lastId)}>
              Back to {last.label}
            </button>
          ) : null}
          {/* anything that keeps moving can be stopped (WCAG 2.2.2) */}
          {reducedMotion() ? null : (
            <button type="button" className="pill" aria-pressed={still} onClick={() => setStill(!still)}>
              Hold still
            </button>
          )}
          {/* the still picture makes no sound */}
          {reducedMotion() ? null : <SoundButton />}
        </div>
        <JaggedRabbit
          hangRef={hangRef}
          armed={!rabbitOff && ((up && !flying) || (focusId === 'home' && !flying))}
          idleRef={idleRef}
          onChange={(idle) => {
            // he was stopped after the floor dropped out: they stay with the holes, and choose
            const freed = !idle && upRef.current && !grabbedRef.current
            if (freed && document.activeElement === document.body)
              document.querySelector<HTMLElement>('.floor__hud [data-for="home"]')?.focus({ preventScroll: true })
            setAnnounce(
              idle === 'count'
                ? `Your cursor is turning into a carrot. In ${floor.countdown} seconds Jagged Rabbit takes you down a rabbit hole. Press any key to stay here.`
                : idle === 'run'
                  ? 'Here comes Jagged Rabbit. Press any key to get away.'
                  : idle
                    ? 'Paused. Press any key to go back to choosing a project.'
                    : freed
                      ? 'The floor is all rabbit holes, one for each project. Choose one, or go back to the Index.'
                      : '',
            )
          }}
          pick={pickWorld}
          onDrop={(id, at) => overview({ id, ...at })}
          onLand={(x, y, amount) => {
            holesRef.current?.dip(x, y, amount)
            warpRef.current?.warp(x, y, 14, 700)
          }}
          onJolt={(x, y, push, ms) => warpRef.current?.warp(x, y, push, ms)}
          onPlunge={(x, y) => {
            holesRef.current?.dip(x, y, 1.8)
            warpRef.current?.warp(x, y, 70, 1700)
          }}
          onGrab={(id) => {
            grabbedRef.current = true
            void go(id)
          }}
        />
        <Warp ref={warpRef} />
        <p className="visually-hidden" aria-live="polite">
          {announce}
        </p>
      </div>
      {/* outside the floor, so the frozen ripple doesn't bend the words */}
      {told ? <Limbo onDrop={() => answerRef.current(true)} onUp={() => answerRef.current(false)} /> : null}
    </FloorContext.Provider>
  )
}
