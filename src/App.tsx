import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Floor, useFloor, type FloorSheet } from './components/Floor'
import { ProjectSheet } from './components/ProjectSheet'
import { pendingIndex, SheetMast } from './components/SheetMast'
import { fullTitleOf } from './components/ProjectMedia'
import { Case, Shelves } from './components/TrophyCase'
import { lead } from './content/cases'
import { NameOrigin } from './components/NameOrigin'
import { Rabbit } from './components/Rabbit'
import { EmailLink } from './components/EmailLink'
import { Lamp, useSheetLights } from './components/Lights'
// Retired with the floor redesign (docs/FLOOR-CAMERA.md): the chalk
// annotations, the changeover cue, the etched attractor and the shape field.
// Showcase and the text index gave way to the trophy case (2026-12-29).
// Their components stay in src/components if a place for them comes back.
import { projectGroups, projects } from './data/projects'
import { sectionReached, track, trackClicks, trackJourney } from './analytics'
import { listenForDemoSound } from './sound'
import { HONEST_MIDDLE, HONEST_MIDDLE_INTRO, HOW_I_WORK } from './content/how'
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
      { id: 'home', label: 'Index', render: (live: boolean) => <HomeSheet live={live} /> },
      ...projects.map((p, i) => ({
        id: p.id,
        label: fullTitleOf(p),
        what: p.what,
        render: (live: boolean) => (
          <ProjectSheet project={p} num={num(i)} next={projects[(i + 1) % projects.length]} live={live} />
        ),
      })),
      { id: 'about', label: 'About', render: (live: boolean) => <AboutSheet live={live} /> },
    ],
    [],
  )

  const onLand = useCallback((id: string, byRabbit = false) => {
    sectionReached(id === 'home' ? 'hero' : id)
    const i = projects.findIndex((p) => p.id === id)
    // dragged in by Jagged Rabbit: nobody chose it, so it isn't an open
    if (i >= 0 && byRabbit) track('rabbit_grab', { project: fullTitleOf(projects[i]) })
    else if (i >= 0)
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

/* =========================================================
   HOME — looks like an ordinary site. Nothing gives the floor away.
   ========================================================= */

function HomeSheet({ live }: { live: boolean }) {
  const { go } = useFloor()
  // the case whose description is showing; it closes once you've gone in
  const [openId, setOpenId] = useState<string | null>(null)
  if (!live && openId) setOpenId(null)
  // tapping the mark makes it blink, as well as going back to the top
  const [taps, setTaps] = useState(0)
  const leadRef = useRef<HTMLDivElement>(null)
  useSheetLights(leadRef, live)
  const liveCount = projects.filter((p) => p.status.live).length
  // Index from another page's header: once Home is the page in focus, go to the index
  useEffect(() => {
    if (!live || !pendingIndex.current) return
    pendingIndex.current = false
    const t = window.setTimeout(() => scrollTo('index'), 60)
    return () => window.clearTimeout(t)
  }, [live])

  const scrollTo = (id: string) => {
    track('nav_click', { section: id })
    const el = document.getElementById(id)
    const scroller = el?.closest<HTMLElement>('.sheet__scroll')
    if (!el || !scroller) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroller.scrollTo({ top: id === 'top' ? 0 : el.offsetTop - 72, behavior: smooth ? 'smooth' : 'auto' })
  }

  return (
    <div id="top">
      <SheetMast
        page="home"
        taps={taps}
        onTop={() => {
          setTaps((n) => n + 1)
          scrollTo('top')
        }}
        onIndex={() => scrollTo('index')}
        meta={
          <>
            <span className="masthead__pip" aria-hidden="true" />
            {projects.length} projects · {liveCount} live · Ravenna OH
          </>
        }
      />

      <section className="hero" aria-labelledby="hero-title">
        <div ref={leadRef} className="hero__lead">
          <p className="pov-name">Bonnie Caroline Remeika</p>
          <h1 className="pov" id="hero-title" tabIndex={-1}>
            Visual designer, <em>systems builder.</em>
          </h1>
          <p className="pov-sub">
            I work on both sides of the line between design and engineering, and I don’t hand off in the
            middle.
          </p>
        </div>

        <Case spec={lead} eager live={live} openId={openId} onOpen={setOpenId} onPick={go} />
      </section>

      <section id="index" className="index" aria-labelledby="index-title">
        {/* no visible heading block: the work starts straight after the hero (Bonnie, 2026-12-30);
            screen readers still get the heading over the three groups */}
        <h2 className="visually-hidden" id="index-title">
          The work
        </h2>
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
              onPick={go}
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
            <dd>30 years · 8 provisional patents</dd>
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
  const topRef = useRef<HTMLHeadingElement>(null)
  useSheetLights(topRef, live)
  return (
    <>
      <SheetMast page="about" meta="About · Record" />

      <section id="about" className="about" aria-labelledby="about-title">
        <h1 ref={topRef} className="psheet__title about__title" id="about-title" tabIndex={-1}>
          <span className="psheet__name">Bonnie Caroline Remeika</span>
          <span className="visually-hidden">: </span>
          <span className="psheet__what">I design systems that scale—and build the interfaces that bring them to life.</span>
        </h1>

        <div className="prose-grid">
          <div className="prose-grid__side">
            <figure className="portrait">
              <img
                src="/bonnie-remeika.jpg"
                alt="Portrait of Bonnie Caroline Remeika: wavy, shoulder-length blonde hair with darker roots, black rectangular glasses, pink lipstick and a soft smile, in a black V-neck top against a blurred teal background."
                width={1000}
                height={1000}
                loading="lazy"
                decoding="async"
              />
            </figure>
            <dl className="prose-grid__spec">
              <div>
                <dt>Availability</dt>
                <dd>Open to new roles · Remote, hybrid or on-site · Open to relocating for the right role</dd>
              </div>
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
                <dd>Art direction · Brand · Motion · Audio · Generative AI · Front-end · Agile · Root cause analysis</dd>
              </div>
              <div>
                <dt>Tools</dt>
                <dd>
                  React · TypeScript · Next.js · Three.js / React Three Fiber · WebGL · deck.gl · Supabase · Node.js ·
                  Shopify OS 2.0 · Plain CSS · GA4 · WCAG 2.2 AA · After Effects · Claude Code · Gemini
                </dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd className="prose-grid__links">
                  <a href="/bonnie-remeika-resume.pdf" target="_blank" rel="noopener" onClick={() => track('resume_open')}>
                    Résumé (PDF)<span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                  <EmailLink from="about facts" />
                  <a
                    href={LINKEDIN}
                    target="_blank"
                    rel="me noreferrer"
                    onClick={() => track('contact_click', { from: 'about facts' })}
                  >
                    LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="prose">
            <p>
              A color picker that gets up and dances. A skeleton who thinks she’s a pop star. Physics equations you
              can wear. A planner for people who hate calendars.
            </p>
            <p>
              I started in print. In the late ’90s and early 2000s I made flyers for the Cleveland music scene, run
              4-up and 8-up at Kinko’s. I learned the darkroom, then worked prepress as a union journeyman.
            </p>
            <p>
              Then the web showed up, and nobody was teaching it yet, so I taught myself. I built my first site on
              Angelfire, back when Borders was stacked with those bold “learn it in 24 hours” books. After that came
              MySpace CSS, table layouts, IE6 and Firefox, Flash, and then the iPhone. I’ve spent 30 years like that:
              predict what’s coming next, put all my focus on it, and learn the rest on the way down.
            </p>
            <p>
              I ran my own studio as creative director, with four designers. Later I spent eight years in regulated
              global pharma, where live had to match approved. A lot of those years went into work where a wrong pixel
              was a real risk. That’s where I got picky. I still am.
            </p>
            <p>
              I work in agile. When something breaks, I ask why five times. When something is new, I go back to first
              principles.
            </p>
            <p>
              Now I build with AI. I bring the idea, the eye and the standards, and I don’t stop until it’s right.
              There’s no degree for this one either.
            </p>
            <p>I design it. I build it. If I don’t know how yet, give me a minute.</p>
            <p>I care about details most people will never notice. I put them there for the ones who will.</p>
            <p className="prose__close">Look closely. I don’t explain everything.</p>
          </div>
        </div>
      </section>

      <section className="record-section how" aria-labelledby="how-title">
        <h2 className="section__title" id="how-title">
          How I work
        </h2>
        <ul className="how__list">
          {HOW_I_WORK.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="record-section honest" aria-labelledby="honest-title">
        <h2 className="section__title" id="honest-title">
          The honest middle
        </h2>
        <p className="honest__intro" id="honest-intro">
          {HONEST_MIDDLE_INTRO}
        </p>
        {/* the roles keep it a table for screen readers when phones restyle the rows as cards */}
        <table className="honest__table" role="table" aria-labelledby="honest-title" aria-describedby="honest-intro">
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">Area</th>
              <th role="columnheader" scope="col">What I can do</th>
              <th role="columnheader" scope="col">Where it stops</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {HONEST_MIDDLE.map((r) => (
              <tr role="row" key={r.area}>
                <th role="rowheader" scope="row">{r.area}</th>
                <td role="cell">
                  <span className="honest__label" aria-hidden="true">What I can do</span>
                  {r.can}
                </td>
                <td role="cell">
                  <span className="honest__label" aria-hidden="true">Where it stops</span>
                  {r.stops}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="record-section working" aria-labelledby="working-title">
        <h2 className="section__title" id="working-title">
          What it’s like to work with me
        </h2>
        <div className="working__grid">
          <div className="working__lead">
            <p>
              I’ve been putting my work in front of people for 30 years. That’s 30 years of criticism. It was
              terrifying when I was young. I did it anyway, and I never stopped.
            </p>
            <p>So talk straight with me. If some tiny thing seems off, say it. I won’t be offended. I want to know.</p>
            <p>
              And send me your specs. There’s a line I love: “There are no boring projects, there are only boring
              executions.” Every spec is a challenge. The geometry, the physics, whatever the rules of that world are:
              what can we make in there?
            </p>
          </div>
          <div className="prose">
            <p>
              I’ll talk straight with you, too. I’ll tell you when it’s not right, even if I can’t say why yet. We’ll find out
              why together. When something is right, I’ll say so, and then nobody touches it.
            </p>
            <p>
              I start with your spec, not a feeling. Then I’ll show you what I see. It might be a folder of pictures, an old TV show, or the way a
              holographic sticker catches the light.
            </p>
            <p>
              I’ll ask to see it early. I think by looking, and I’d rather react to something real than talk about
              something perfect.
            </p>
            <p>I won’t hand you an idea and disappear. I design and I build, so I know what I’m asking for.</p>
            <p>You’ll make something you didn’t know you could. That’s the part I like best.</p>
          </div>
        </div>

        <div className="tries">
          <div className="tries__text">
            <h3 className="tries__title">One rabbit, a lot of tries</h3>
            <p>
              I love working with AI because I can iterate so fast. This is me working out what one rabbit should look
              like, testing it every way I could think of.
            </p>
            <p>
              When you have to make every version by hand, you can get stuck here for a year. Now I get to try them
              all, and spend my time deciding.
            </p>
          </div>
          <div className="tries__sheet">
            <img
              src="/about/rabbits.jpg"
              alt="Fifteen versions of one rabbit: thin ink lines, a bold brush outline, tiger stripes, a running ink splash, a storybook tiger bunny, two rabbits hugging a glowing amber crystal, a single-line drawing, one built from nuts and bolts, one leaping in white stripes, one made of jagged shards, a folded-paper head, one carved in steel, and a steel one lit from inside. The last square holds the winner, Jagged Rabbit: the jagged shards in black on pale steel, now with big round cartoon eyes."
              width={1200}
              height={960}
              loading="lazy"
              decoding="async"
            />
            <Rabbit className="tries__pick" />
          </div>
        </div>
      </section>

      <NameOrigin live={live} />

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
          <button type="button" className="pill" onClick={() => go('home')}>
            <span aria-hidden="true">← </span>Index
          </button>
          <button type="button" className="pill pill--amber" onClick={() => overview()}>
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
        <time dateTime="2026">© 2026</time> Bonnie Caroline Remeika. Jagged Rabbit™, all rights reserved.
      </p>
      {egg && <Dare />}
    </footer>
  )
}
