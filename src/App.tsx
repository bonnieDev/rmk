import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Floor, useFloor, type FloorSheet } from './components/Floor'
import { ProjectSheet } from './components/ProjectSheet'
import { MastMark, SheetMast } from './components/SheetMast'
import { fullTitleOf } from './components/ProjectMedia'
import { Case, Shelves } from './components/TrophyCase'
import { lead } from './content/cases'
import { NameOrigin } from './components/NameOrigin'
import { Rabbit } from './components/Rabbit'
import { Lamp, useSheetLights } from './components/Lights'
// Retired with the floor redesign (docs/FLOOR-CAMERA.md): the chalk
// annotations, the changeover cue, the etched attractor and the shape field.
// Showcase and the text index gave way to the trophy case (2026-12-29).
// Their components stay in src/components if a place for them comes back.
import { projectGroups, projects } from './data/projects'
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
        left={
          // Home is the top of the site: the mark takes you to the top of the page
          <button
            type="button"
            className="masthead__back"
            onClick={() => {
              setTaps((n) => n + 1)
              scrollTo('top')
            }}
          >
            <MastMark taps={taps} />
            <span className="visually-hidden">rmk.systems</span>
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

        <Case spec={lead} eager live={live} openId={openId} onOpen={setOpenId} onPick={(id, el) => go(id, el, { direct: true })} />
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
      <SheetMast meta="About · Record" />

      <section id="about" className="about" aria-labelledby="about-title">
        <h1 ref={topRef} className="psheet__title about__title" id="about-title" tabIndex={-1}>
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
                <dd>Art direction · Brand · Motion · Audio · Generative AI · Front-end · Agile · Root cause analysis</dd>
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
              myself. I built my first website on Angelfire. I’ve spent 30 years like that: predict what’s coming next, put all my focus on it, and learn the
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
            <p>
              I was here for waterfall. When everyone started asking “are you waterfall or agile?”, I thought it was a
              silly question. Then I was properly trained in agile, working with a team of great engineers, and it won
              me over. It’s how I like to work: make a piece, show it, fix it, go again.
            </p>
            <p>
              When something breaks, I ask why. Then I ask why again. I’m all about the five whys, and I’ve had a lot
              of training in root cause analysis, so I fix the cause and not just the symptom. When something is new, I
              go back to first principles: what do we know is true, and what can we build from there?
            </p>
            <p>I care about details most people will never notice. I put them there for the ones who will.</p>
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
