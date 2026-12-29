import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { GenerativeRMKLogo } from './components/GenerativeRMKLogo'
import { Floor, useFloor, type FloorSheet } from './components/Floor'
import { ProjectSheet } from './components/ProjectSheet'
import { MastMark, SheetMast } from './components/SheetMast'
import { fullTitleOf } from './components/ProjectMedia'
import { Case, Shelves } from './components/TrophyCase'
import { lead } from './content/cases'
import { Lamp, useSheetLights } from './components/Lights'
// Retired with the floor redesign (docs/FLOOR-CAMERA.md): the chalk
// annotations, the changeover cue, the etched attractor and the shape field.
// Showcase and the text index gave way to the trophy case (2026-12-29).
// Their components stay in src/components if a place for them comes back.
import { projectGroups, projects, type Project } from './data/projects'
import { sectionReached, track, trackClicks, trackJourney } from './analytics'
import { listenForDemoSound } from './sound'
import './App.css'

/** The only way to reach Bonnie: LinkedIn. No email on the site. */
const LINKEDIN = 'https://www.linkedin.com/in/rmksystems'

/** Hero manifest — the spec sheet beside the mark */
const MANIFEST = [
  { key: 'Name', value: 'Bonnie Caroline Remeika' },
  { key: 'Practice', value: 'RMK Systems — independent' },
  { key: 'Location', value: 'Ravenna, Ohio · US' },
] as const

/**
 * Career eras, drawn from the practice itself.
 * Employers and dates live in the full résumé, linked below the list.
 */
const RECORD = [
  {
    id: 'origin',
    label: 'Origin',
    span: 'Pre-curriculum',
    body: 'Print, darkrooms, and the web before any of those had a proper course of study.',
  },
  {
    id: 'boutique',
    label: 'Boutique',
    span: 'Studio work',
    body: 'Creative director of my own studio: brand, print and web for clients, and the craft bar for a team of four designers whose work I reviewed on every job.',
  },
  {
    id: 'mobile',
    label: 'Mobile',
    span: 'First mobile web',
    body: 'Front-end delivery when the constraints were severe and the conventions did not exist yet.',
  },
  {
    id: 'regulated',
    label: 'Regulated',
    span: 'Enterprise product',
    body: 'Eight years stewarding global brand and design systems for international pharmaceutical brands, across markets, where live has to match approved exactly.',
  },
  {
    id: 'ai-native',
    label: 'AI-native',
    span: 'Current',
    body: 'Art direction, generative video, AI agents, code, and worlds.',
  },
] as const

const num = (i: number) => String(i + 1).padStart(2, '0')

export default function App() {
  // The visitor's path, for Analytics → User explorer
  useEffect(() => trackJourney(), [])
  // Every click, named by where it was and what it was
  useEffect(() => trackClicks(), [])
  // One sound at a time across the videos and demos
  useEffect(() => listenForDemoSound(), [])

  const sheets = useMemo<FloorSheet[]>(
    () => [
      { id: 'home', num: '00', label: 'Index', render: (live: boolean) => <HomeSheet live={live} /> },
      ...projects.map((p, i) => ({
        id: p.id,
        num: num(i),
        label: fullTitleOf(p),
        what: p.what,
        render: (live: boolean) => (
          <ProjectSheet project={p} num={num(i)} next={projects[(i + 1) % projects.length]} live={live} />
        ),
      })),
      { id: 'about', num: '—', label: 'About', render: (live: boolean) => <AboutSheet live={live} /> },
    ],
    [],
  )

  const onLand = useCallback((id: string) => {
    sectionReached(id === 'home' ? 'hero' : id)
    const i = projects.findIndex((p) => p.id === id)
    if (i >= 0)
      track('project_open', {
        project: fullTitleOf(projects[i]),
        position: i + 1,
        group: projectGroups.find((g) => g.id === projects[i].group)?.label ?? '',
      })
  }, [])

  const onOverview = useCallback((from: string) => track('view_from_above', { from }), [])

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.querySelector<HTMLElement>('.sheet.is-focus h1')?.focus({ preventScroll: true })
        }}
      >
        Skip to content
      </a>
      <main id="main">
        <Floor sheets={sheets} onLand={onLand} onOverview={onOverview} />
        <Lamp />
      </main>
    </>
  )
}

/**
 * The masthead's small mark stays out of the way while the page's own is on
 * screen, and docks into the bar once that one scrolls off.
 */
function useDock(ref: RefObject<HTMLDivElement | null>) {
  const [docked, setDocked] = useState(false)
  useEffect(() => {
    const el = ref.current
    const root = el?.closest<HTMLElement>('.sheet__scroll') ?? null
    if (!el) return undefined
    const io = new IntersectionObserver(([e]) => setDocked(!e.isIntersecting), {
      root,
      // the bar covers the top 56px
      rootMargin: '-56px 0px 0px 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return docked
}

/* =========================================================
   HOME — looks like an ordinary site. Nothing gives the floor away.
   ========================================================= */

function HomeSheet({ live }: { live: boolean }) {
  const { go } = useFloor()
  const [hovered, setHovered] = useState<Project | null>(null)
  // the case whose description is showing; it closes once you've gone in
  const [openId, setOpenId] = useState<string | null>(null)
  if (!live && openId) setOpenId(null)
  const pace = hovered ? 'hover' : 'slow'
  const heroMarkRef = useRef<HTMLDivElement>(null)
  useSheetLights(heroMarkRef, live)
  const docked = useDock(heroMarkRef)
  const liveCount = projects.filter((p) => p.status.live).length

  const scrollTo = (id: string) => {
    track('nav_click', { section: id })
    const el = document.getElementById(id)
    const scroller = el?.closest<HTMLElement>('.sheet__scroll')
    if (!el || !scroller) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroller.scrollTo({ top: id === 'top' ? 0 : el.offsetTop - 56, behavior: smooth ? 'smooth' : 'auto' })
  }

  return (
    <div id="top">
      <SheetMast
        left={
          // Home is the top of the site: the mark takes you to the top of the page
          <button
            type="button"
            className={`masthead__back masthead__back--dock${docked ? ' is-docked' : ''}`}
            onClick={() => scrollTo('top')}
          >
            <MastMark live={live} />
            <span className="masthead__word">rmk.systems</span>
            <span className="visually-hidden">, back to top</span>
          </button>
        }
        nav={
          <>
            <button type="button" onClick={() => scrollTo('index')}>
              Index
            </button>
            <button
              type="button"
              onClick={(e) => {
                track('nav_click', { section: 'about' })
                go('about', e.currentTarget, { direct: true })
              }}
            >
              About
            </button>
          </>
        }
        meta={
          <>
            <span className="masthead__pip" aria-hidden="true" />
            {liveCount} live · Ravenna OH
          </>
        }
      />

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__lead">
          <div ref={heroMarkRef} className="hero__mark">
            <GenerativeRMKLogo seed="rmk" pace={pace} paused={!live} hideTicker className="rmk-logo--heavy" />
          </div>
          <h1 className="pov" id="hero-title" tabIndex={-1}>
            Visual designer, <em>systems builder.</em>
          </h1>
          <p className="pov-sub">
            I work on both sides of the line between design and engineering, and I don’t hand off in the
            middle.
          </p>
        </div>

        <Case spec={lead} eager live={live} openId={openId} onOpen={setOpenId} onPick={(id, el) => go(id, el, { direct: true })} onHover={setHovered} />
      </section>

      <section id="index" className="index" aria-labelledby="index-title">
        <div className="index__head">
          <h2 className="label" id="index-title">
            The work
          </h2>
        </div>
        {projectGroups.map((g) => (
          <div className="index__group" key={g.id}>
            <h3 className="index__group-title" id={`index-${g.id}`}>
              {g.label}
            </h3>
            <Shelves
              group={g.id}
              labelledBy={`index-${g.id}`}
              live={live}
              openId={openId}
              onOpen={setOpenId}
              onPick={(id, el) => go(id, el, { direct: true })}
              onHover={setHovered}
            />
          </div>
        ))}
      </section>

      <section className="manifest-strip" aria-labelledby="manifest-title">
        <h2 className="label" id="manifest-title">System manifest</h2>
        <dl className="manifest">
          {MANIFEST.map((row) => (
            <div className="manifest__row" key={row.key}>
              <dt>{row.key}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
          <div className="manifest__row">
            <dt>Record</dt>
            <dd>25 years · 8 provisional patents</dd>
          </div>
          <div className="manifest__row">
            <dt>Contact</dt>
            <dd>
              <a
                className="manifest__link"
                href={LINKEDIN}
                target="_blank"
                rel="me noreferrer"
                onClick={() => track('contact_click', { from: 'manifest' })}
              >
                Message me on LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              {' · '}open to new roles
            </dd>
          </div>
        </dl>
      </section>

      <SiteFoot egg />
    </div>
  )
}

/* =========================================================
   ABOUT + RECORD
   ========================================================= */

function AboutSheet({ live }: { live: boolean }) {
  const { go, overview } = useFloor()
  const markRef = useRef<HTMLDivElement>(null)
  useSheetLights(markRef, live)
  const docked = useDock(markRef)
  return (
    <>
      <SheetMast meta="About · Record" live={live} docked={docked} />

      <section id="about" className="about" aria-labelledby="about-title">
        <div className="hero__lead">
          <div ref={markRef} className="hero__mark">
            <GenerativeRMKLogo seed="rmk" paused={!live} hideTicker className="rmk-logo--heavy" />
          </div>
        </div>
        <h1 className="psheet__title about__title" id="about-title" tabIndex={-1}>
          <span className="psheet__name">Bonnie Caroline Remeika</span>
          <span className="visually-hidden">: </span>
          <span className="psheet__what">I make things that didn’t exist until I wanted them to.</span>
        </h1>

        <div className="prose-grid">
          <div className="prose-grid__side">
            <figure className="portrait">
              <img
                src="/bonnie-remeika.jpg"
                alt="Portrait of Bonnie Caroline Remeika: shoulder-length wavy light-brown hair with bangs, a soft smile, and a black top, in a bright office."
                width={640}
                height={1009}
                loading="lazy"
                decoding="async"
              />
            </figure>
            <dl className="prose-grid__spec">
              <div>
                <dt>Role</dt>
                <dd>Visual designer · Art director · Creative technologist</dd>
              </div>
              <div>
                <dt>Base</dt>
                <dd>Ravenna, Ohio</dd>
              </div>
              <div>
                <dt>Depth</dt>
                <dd>Art direction · Brand · Motion · Audio · Generative AI · Front-end</dd>
              </div>
            </dl>
          </div>

          <div className="prose">
            <p>
              A color picker that gets up and dances. A skeleton who thinks she’s a pop star. Physics equations you
              can wear. A planner for people who hate calendars.
            </p>
            <p>
              I started in print and darkrooms. Then the web showed up, and nobody was teaching it yet, so I taught
              myself. I’ve been doing that for 25 years: find the edge of what I know, step over it, and learn the
              rest on the way down.
            </p>
            <p>
              A lot of those years went into work where a wrong pixel was a real risk. That’s where I got picky. I
              still am.
            </p>
            <p>
              Now I build with AI. I bring the idea, the eye and the standards, and I don’t stop until it’s right.
              There’s no degree for this one either.
            </p>
            <p>I design it. I build it. If I don’t know how yet, give me a minute.</p>
            <p className="prose__close">Look closely. I don’t explain everything.</p>
          </div>
        </div>
      </section>

      <section id="resume" className="record-section" aria-labelledby="record-title">
        <p className="label">Record</p>
        <h2 className="section__title" id="record-title">
          The long path, in eras.
        </h2>
        <ol className="record">
          {RECORD.map((era, i) => (
            <li className="record__row" key={era.id}>
              <p className="record__n">
                {num(i)}
                <span aria-hidden="true"> / </span>
                <span className="record__label">{era.label}</span>
              </p>
              <p className="record__span">{era.span}</p>
              <p className="record__body">{era.body}</p>
            </li>
          ))}
        </ol>

        <div className="record__foot">
          <p className="record__note">Full résumé — names, dates, and scope.</p>
          <div className="record__links">
            <a
              className="pill pill--amber"
              href={LINKEDIN}
              rel="me noreferrer"
              target="_blank"
              onClick={() => track('contact_click', { from: 'record' })}
            >
              Message me on LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <a
              className="pill"
              href="/bonnie-remeika-resume.pdf"
              target="_blank"
              rel="noopener"
              onClick={() => track('resume_open')}
            >
              Résumé (PDF)
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <a className="pill" href="https://cirkitree.xyz/" rel="me noreferrer" target="_blank">
              Cirkitree index<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <nav className="psheet__nav" aria-label="Next">
          <button type="button" className="pill" onClick={(e) => go('home', e.currentTarget, { direct: true })}>
            <span aria-hidden="true">← </span>Index
          </button>
          <button type="button" className="pill pill--amber" onClick={overview}>
            View from above
          </button>
        </nav>
      </section>

      <SiteFoot />
    </>
  )
}

/**
 * An Easter egg: the last thing on Home is a bare number, 0x44415245, which
 * is ASCII for DARE. Tapping it shows the rest of its line of code.
 */
function Dare() {
  const [open, setOpen] = useState(false)
  return (
    <p className="dare">
      <span role="status">{open && <span className="dare__line">i_dare_you_to_compete = </span>}</span>
      <button type="button" className="dare__hex" aria-expanded={open} onClick={() => setOpen(!open)}>
        0x44415245
      </button>
      {open && <span aria-hidden="true">;</span>}
    </p>
  )
}

function SiteFoot({ egg = false }: { egg?: boolean }) {
  return (
    <footer className="site-foot">
      <p>
        rmk.systems ·{' '}
        <a href="https://cirkitree.xyz/" rel="me noreferrer" target="_blank">
          cirkitree.xyz
        </a>
      </p>
      <p>
        <a href={LINKEDIN} rel="me noreferrer" target="_blank" onClick={() => track('contact_click', { from: 'footer' })}>
          Contact me on LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
        </a>
        {' · '}Ravenna, Ohio
      </p>
      <p>
        <time dateTime="2026">© 2026</time> Bonnie Caroline Remeika
      </p>
      {egg && <Dare />}
    </footer>
  )
}
