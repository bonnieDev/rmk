import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { floor } from '../../content/floor'
import {
  aerialCam,
  clearGuides,
  computeLayout,
  drawGuides,
  easeInOut,
  easeOut,
  flight,
  focusCam,
  midCam,
  toTransform,
  toWorld,
  type Cam,
  type Layout,
} from './camera'
import { JaggedRabbit } from './JaggedRabbit'
import { glyphs } from '../../content/glyphs'
import { GlyphGlimpse } from '../Glyph'
import { useRoam } from './useRoam'
import './Floor.css'

export interface FloorSheet {
  id: string
  /** catalog number printed on the floor, e.g. "04" */
  num: string
  /** name printed on the floor and read out on landing */
  label: string
  /** what it is, in plain words, printed under the name */
  what?: string
  /** live: this sheet is the one in focus, so it can run video and demos */
  render: (live: boolean) => ReactNode
}

interface FloorApi {
  /**
   * Fly to a sheet. Pass the clicked element so the guide starts there.
   * From a flat page this reveals the floor, lines the sheet up and waits for
   * the visitor to choose it; `direct` (Go, Next, going back, going home)
   * steps straight in, and the floor never shows.
   */
  go: (id: string, origin?: Element | null, opts?: { direct?: boolean }) => void
  /** Pull all the way up */
  overview: () => void
  /**
   * Back to the sheet you came from. Inside the site it is the browser's
   * back, so the two never disagree; arriving from outside, it's the Index
   * (and never leaves the site).
   */
  back: (origin?: Element | null) => void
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
  /** A sheet was reached: on load, by a flight, or by back/forward */
  onLand?: (id: string, byRabbit?: boolean) => void
  /** The visitor pulled all the way up */
  onOverview?: (from: string) => void
}

/**
 * The page's own size. Not window.innerWidth/innerHeight: on iPad and iPhone
 * those shrink while someone pinch-zooms, and the whole site was laid out
 * again at that tiny width.
 */
const pageSize = () => {
  const el = document.documentElement
  return { w: el.clientWidth, h: el.clientHeight }
}
/** The browser's own pinch zoom is on (it always stays allowed, WCAG 1.4.4) */
const pageZoomed = () => (window.visualViewport?.scale ?? 1) > 1.01

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Old and new addresses: #aether-command, #work-aether-command, #about, #resume, #index */
function fromHash(hash: string, ids: string[]): { id: string; anchor?: string } {
  const h = decodeURIComponent(hash.replace(/^#/, ''))
  if (!h) return { id: 'home' }
  if (h === 'index') return { id: 'home', anchor: 'index' }
  if (h === 'resume' || h === 'record') return { id: 'about', anchor: 'resume' }
  // Litsteel was Lightwire, then briefly Harelight; old links still land
  const id = h.replace(/^work-/, '').replace(/^(lightwire|harelight)$/, 'litsteel')
  return ids.includes(id) ? { id } : { id: 'home' }
}

/** Refresh always goes back to Home (Bonnie). A link to a project, opened fresh, still lands there */
const refreshed = () =>
  (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload'

const hashFor = (id: string) => (id === 'home' ? location.pathname + location.search : `#${id}`)

/**
 * The floor and the camera (docs/FLOOR-CAMERA.md). The site looks flat until
 * the first click; then the camera pulls up, lines up the pick, and dives.
 */
export function Floor({ sheets, onLand, onOverview }: FloorProps) {
  const ids = useMemo(() => sheets.map((s) => s.id), [sheets])
  const [layout, setLayout] = useState<Layout>(() => {
    const { w, h } = pageSize()
    return computeLayout(w, h, ids)
  })
  const [start] = useState(() => fromHash(refreshed() ? '' : location.hash, ids))
  const [focusId, setFocusId] = useState<string | null>(start.id)
  const [up, setUp] = useState(false)
  const [flying, setFlying] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [lastId, setLastId] = useState(start.id)
  const lastIdRef = useRef(start.id)
  const [backTo, setBackTo] = useState<string | null>(null)
  /** the sheet the guides are lining up, waiting for the visitor to choose it */
  const [pending, setPending] = useState<string | null>(null)
  const pendingRef = useRef<string | null>(null)
  const setPendingBoth = (id: string | null) => {
    pendingRef.current = id
    setPending(id)
  }

  const floorRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const guidesRef = useRef<SVGSVGElement>(null)
  const layoutRef = useRef(layout)
  const camRef = useRef<Cam>(focusCam(layout.sheets[start.id]))
  const focusRef = useRef<string | null>(start.id)
  /** a floor sheet button to focus as soon as the floor buttons render */
  const hitFocusRef = useRef<string | null>(null)
  const upRef = useRef(false)
  const busyRef = useRef(false)
  /** the project whose hidden glyph is passing by, mid-step */
  const [glimpse, setGlimpse] = useState<string | null>(null)
  /** the idle screen is up */
  const idleRef = useRef(false)
  /** Jagged Rabbit is dragging the visitor in: not a project they chose */
  const grabbedRef = useRef(false)
  /** projects seen or already dragged into this visit, so he goes somewhere new */
  const seenRef = useRef(new Set<string>())
  /** the roaming glide's frame (useRoam) */
  const momentumRef = useRef(0)
  const stopMomentum = () => cancelAnimationFrame(momentumRef.current)
  /** set while the line-up beat holds: calling it cancels the dive */
  const grabRef = useRef<(() => void) | null>(null)
  /** after a flight, move keyboard focus to the new sheet's heading */
  const landedRef = useRef(false)
  const onLandRef = useRef(onLand)
  const onOverviewRef = useRef(onOverview)
  onLandRef.current = onLand
  onOverviewRef.current = onOverview

  const labelOf = useCallback((id: string) => sheets.find((s) => s.id === id), [sheets])
  const sheetEl = (id: string) => worldRef.current?.querySelector<HTMLElement>(`[data-sheet="${id}"]`)

  const setCam = (c: Cam) => {
    camRef.current = c
    if (worldRef.current) worldRef.current.style.transform = toTransform(c, layoutRef.current)
  }

  const scale = () => (layoutRef.current.narrow ? floor.narrow.timeScale : 1)

  /**
   * The line-up hold. A press anywhere during it cancels the dive: the guides
   * fade, the camera stays put, and the press is already a drag (useRoam).
   * Resolves true if it was grabbed.
   */
  const holdOrGrab = (ms: number) =>
    new Promise<boolean>((resolve) => {
      floorRef.current?.classList.add('is-lineup')
      const done = (grabbed: boolean) => {
        window.clearTimeout(timer)
        grabRef.current = null
        floorRef.current?.classList.remove('is-lineup')
        resolve(grabbed)
      }
      const timer = window.setTimeout(() => done(false), ms)
      grabRef.current = () => {
        // stay up here, synchronously, so the drag can start on this press
        clearGuides(guidesRef.current!)
        upRef.current = true
        busyRef.current = false
        setFlying(false)
        setAnnounce('View from above. Every project is laid out on the floor; choose one to open it.')
        done(true)
      }
    })

  /** Reduced motion: no flight, a short cross-fade straight to the end */
  const fadeTo = async (c: Cam) => {
    const world = worldRef.current!
    await world.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished
    setCam(c)
    await world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 }).finished
    world.getAnimations().forEach((a) => a.cancel())
  }

  /** Straight in: this page comes forward and fades, the next one settles */
  const stepTo = async (c: Cam) => {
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
    setCam(c)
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

  /** Out of the bottom of the rabbit hole: it's already dark, so the new page just rises */
  const surface = async (c: Cam) => {
    clearGuides(guidesRef.current!)
    setPendingBoth(null)
    setUp(false)
    setCam(c)
    await stageRef.current!.animate(
      [
        { opacity: 0, transform: 'scale(0.72)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 620, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
    ).finished
  }

  const land = useCallback(
    (id: string, history: 'push' | 'none') => {
      const L = layoutRef.current
      setCam(focusCam(L.sheets[id]))
      const scroller = sheetEl(id)?.querySelector<HTMLElement>('.sheet__scroll')
      if (scroller) scroller.scrollTop = 0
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
    async (toId: string, origin?: Element | null, history: 'push' | 'none' = 'push', quick = false) => {
      if (busyRef.current) return
      const L = layoutRef.current
      const T = L.sheets[toId]
      if (!T) return
      const fromId = focusRef.current
      if (toId === fromId && !upRef.current) return
      busyRef.current = true
      stopMomentum()

      // where the click came from, in world coordinates
      const origin0 = fromId ? L.sheets[fromId] : undefined
      let from = origin0 ? { x: origin0.cx, y: origin0.cy } : { x: camRef.current.cx, y: camRef.current.cy }
      if (origin && origin0 && !upRef.current) from = toWorld(L, origin0, origin.getBoundingClientRect())

      setFlying(true)
      setFocusId(null)
      focusRef.current = null

      if (reducedMotion()) {
        await fadeTo(focusCam(T))
      } else if (grabbedRef.current) {
        const scroller = sheetEl(toId)?.querySelector<HTMLElement>('.sheet__scroll')
        if (scroller) scroller.scrollTop = 0
        await surface(focusCam(T))
      } else if (quick && !upRef.current) {
        const scroller = sheetEl(toId)?.querySelector<HTMLElement>('.sheet__scroll')
        if (scroller) scroller.scrollTop = 0
        setGlimpse(toId)
        await stepTo(focusCam(T))
      } else if (upRef.current) {
        // already above, and the visitor chose this sheet: line it up (unless
        // it already is), then dive
        if (pendingRef.current !== toId) {
          drawGuides(guidesRef.current!, L, from, T, camRef.current.s, `${labelOf(toId)?.num} ${labelOf(toId)?.label}`)
          if (await holdOrGrab(500 * scale())) return
        }
        setPendingBoth(null)
        setUp(false)
        clearGuides(guidesRef.current!)
        await flight(worldRef.current!, L, camRef.current, focusCam(T), floor.timing.dive * scale(), easeInOut)
      } else {
        const mid = midCam(L, from, origin0 ?? T, T)
        setUp(true)
        // 1. pull up: the page was lying on a floor all along
        await flight(worldRef.current!, L, camRef.current, mid, floor.timing.pullUp * scale(), easeOut)
        setCam(mid)
        // 2. the lines line it up, and the camera waits. The visitor is in
        // control on the floor: choose this sheet to go in (beat 3), choose
        // another, or drag around. Nothing dives on its own.
        drawGuides(guidesRef.current!, L, from, T, mid.s, `${labelOf(toId)?.num} ${labelOf(toId)?.label}`)
        setPendingBoth(toId)
        upRef.current = true
        busyRef.current = false
        setFlying(false)
        setAnnounce(
          `Floor view. ${labelOf(toId)?.label} is lined up: choose it to open it, or choose another sheet.`,
        )
        // keyboard goes to the lined-up sheet, so Enter goes in (focused
        // once the floor buttons have rendered, see the effect below)
        hitFocusRef.current = toId
        return
      }
      land(toId, history)
    },
    [land, labelOf],
  )

  const overview = useCallback(async () => {
    if (busyRef.current || upRef.current) return
    busyRef.current = true
    stopMomentum()
    const L = layoutRef.current
    const fromId = focusRef.current ?? 'home'
    const target = aerialCam(L, L.sheets[fromId], reducedMotion())
    setFlying(true)
    setUp(true)
    setFocusId(null)
    focusRef.current = null
    upRef.current = true
    setPendingBoth(null)
    if (reducedMotion()) await fadeTo(target)
    else await flight(worldRef.current!, L, camRef.current, target, floor.timing.aerial * scale(), easeOut)
    setCam(target)
    busyRef.current = false
    setFlying(false)
    setAnnounce('View from above. Every project is laid out on the floor; choose one to open it.')
    onOverviewRef.current?.(fromId)
    // keep the keyboard where it was: on the sheet you came from
    hitFocusRef.current = fromId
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
    setCam(focusCam(layoutRef.current.sheets[start.id]))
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
    sheetEl(focusId)?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [focusId])

  // resize: new layout, camera snaps to where it was looking
  useEffect(() => {
    const onResize = () => {
      const { w, h } = pageSize()
      // zooming also fires resize; nothing to do unless the page itself changed
      if (w === layoutRef.current.W && h === layoutRef.current.H) return
      const L = computeLayout(w, h, ids)
      layoutRef.current = L
      setLayout(L)
      if (busyRef.current) return
      setCam(upRef.current ? aerialCam(L, L.sheets[lastId], reducedMotion()) : focusCam(L.sheets[focusRef.current ?? 'home']))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [ids, lastId])

  // While the page itself is zoomed in, fingers belong to the browser, so the
  // visitor can always pinch back out; the floor's own drag and pinch wait.
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return undefined
    const sync = () => floorRef.current?.classList.toggle('is-zoomed', pageZoomed())
    sync()
    vv.addEventListener('resize', sync)
    return () => vv.removeEventListener('resize', sync)
  }, [up, flying])

  // back / forward fly between addresses
  useEffect(() => {
    const onPop = () => {
      const { id } = fromHash(location.hash, ids)
      go(id, null, 'none', true)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [go, ids])

  // Esc: home ↔ view from above
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || busyRef.current) return
      if (upRef.current) go(lastId === 'home' ? 'home' : lastId, null)
      else overview()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, overview, lastId])

  // drag, fling, zoom and tap, once the floor is revealed
  useRoam({
    floorRef,
    momentum: momentumRef,
    camRef,
    layoutRef,
    setCam,
    canRoam: () => upRef.current && !busyRef.current && !idleRef.current && !pageZoomed(),
    grabLineUp: () => {
      if (!grabRef.current) return false
      grabRef.current()
      return true
    },
    onTap: (id) => void go(id),
  })

  const backLabel = labelOf(backTo ?? 'home')?.label ?? 'Index'
  const api = useMemo<FloorApi>(
    () => ({
      go: (id, origin, opts) => void go(id, origin, 'push', Boolean(opts?.direct)),
      overview: () => void overview(),
      back: (origin) => {
        if ((floorHistory()?.rmkDepth ?? 0) > 0) window.history.back()
        else void go('home', origin, 'push', true)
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
    const id = from[Math.floor(Math.random() * from.length)]
    return {
      id,
      el: () =>
        upRef.current
          ? document.querySelector(`.floor__hit[data-for="${id}"]`)
          : (document.querySelector(`.sheet.is-focus [data-case="${id}"]`) ?? null),
    }
  }
  const L = layout
  const resting = up && !flying

  // The floor's sheet buttons only exist while resting, so focus waits for
  // them to render. Focusing on the next frame raced React's commit and left
  // keyboard users on <body> (WCAG 2.4.3).
  useEffect(() => {
    if (!resting || !hitFocusRef.current) return
    const id = hitFocusRef.current
    hitFocusRef.current = null
    document.querySelector<HTMLElement>(`.floor__hit[data-for="${id}"]`)?.focus({ preventScroll: true })
  }, [resting, pending])
  const last = labelOf(lastId)

  return (
    <FloorContext.Provider value={api}>
      <div
        ref={floorRef}
        className={['floor', up ? 'is-up' : '', flying ? 'is-flying' : ''].filter(Boolean).join(' ')}
        style={{ '--floor-perspective': `${floor.camera.perspective}px` } as CSSProperties}
      >
        <div
          className="floor__stage"
          ref={stageRef}
          // the stage never scrolls; focus moves can try to, so undo it
          onScroll={(e) => {
            e.currentTarget.scrollTop = 0
            e.currentTarget.scrollLeft = 0
          }}
        >
          <div
            className="floor__world"
            ref={worldRef}
            style={
              {
                width: L.worldW,
                height: L.worldH,
                '--floor-cell': `${L.W / 8}px`,
                // reads about 10px on screen from all the way up, but never so
                // big that a name runs into the next sheet's (iPad, sideways)
                '--floor-tag': `${Math.round(Math.min(10 / aerialCam(L, undefined, true).s, L.narrow ? Infinity : L.W * 0.044))}px`,
              } as CSSProperties
            }
          >
            <div className="floor__grid" aria-hidden="true" />
            {sheets.map((s) => {
              const p = L.sheets[s.id]
              if (!p) return null
              const focused = s.id === focusId
              const place = { left: p.x, top: p.y, width: L.W, height: L.H, transform: `rotate(${p.r}deg)` }
              return (
                <Fragment key={s.id}>
                  <article
                    className={`sheet${focused ? ' is-focus' : ''}`}
                    data-sheet={s.id}
                    inert={!focused}
                    aria-hidden={focused ? undefined : true}
                    style={place}
                  >
                    <div className="sheet__scroll">{s.render(focused)}</div>
                  </article>
                  <p
                    className="floor__tag"
                    aria-hidden="true"
                    style={{ left: p.x, top: p.y + L.H * 1.05, transform: `rotate(${p.r}deg)` }}
                  >
                    <b>{s.id === 'home' ? '00' : s.num}</b>
                    {s.id === 'home' ? 'Index · you were here' : s.label}
                    {s.what ? <span className="floor__what">{s.what}</span> : null}
                  </p>
                  {resting ? (
                    <button
                      type="button"
                      className={`floor__hit${pending === s.id ? ' is-target' : ''}`}
                      data-for={s.id}
                      aria-label={`Open ${s.id === 'home' ? 'the index' : s.what ? `${s.label}: ${s.what}` : s.label}`}
                      style={place}
                      onClick={() => void go(s.id)}
                    />
                  ) : null}
                </Fragment>
              )
            })}
            <svg
              className="floor__guides"
              ref={guidesRef}
              width={L.worldW}
              height={L.worldH}
              viewBox={`0 0 ${L.worldW} ${L.worldH}`}
              aria-hidden="true"
            />
          </div>
        </div>

        {glimpse && glyphs[glimpse] ? (
          <GlyphGlimpse key={glimpse} id={glimpse} onDone={() => setGlimpse(null)} />
        ) : null}

        <p className="floor__hint" aria-hidden="true">
          {pending ? (
            <>
              Click <em>{labelOf(pending)?.label}</em> to go in · or drag to look around
            </>
          ) : (
            <>
              You were looking down the whole time · <em>drag to look around</em> · click a sheet to land
            </>
          )}
        </p>
        <div className="floor__hud" role="group" aria-label="View from above" inert={!resting}>
          <button type="button" className="pill" onClick={() => void go('home')}>
            <span className="floor__dot" aria-hidden="true" /> Index
          </button>
          {last && lastId !== 'home' ? (
            <button type="button" className="pill pill--amber" onClick={() => void go(lastId)}>
              Back to {last.label}
            </button>
          ) : null}
        </div>
        <JaggedRabbit
          armed={resting || (focusId === 'home' && !flying)}
          idleRef={idleRef}
          onChange={(idle) =>
            setAnnounce(
              idle === 'run'
                ? 'Jagged Rabbit is coming to take you down a rabbit hole. Press any key to stay here.'
                : idle
                  ? 'Paused. Press any key to go back to choosing a project.'
                  : '',
            )
          }
          pick={pickWorld}
          onGrab={(id) => {
            grabbedRef.current = true
            void go(id, null, 'push', true)
          }}
        />
        <p className="visually-hidden" aria-live="polite">
          {announce}
        </p>
      </div>
    </FloorContext.Provider>
  )
}
