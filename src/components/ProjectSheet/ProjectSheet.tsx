import { useId, useRef } from 'react'
import type { Project } from '../../data/projects'
import { useFloor } from '../Floor'
import { ProjectMedia, fullTitleOf, hasMedia, posterOf } from '../ProjectMedia'
import { SheetMast } from '../SheetMast'
import { useSheetLights } from '../Lights'
import { GlassPanes } from '../Glass'
import { EditionMaker } from '../EditionMaker'
import { GlyphMark } from '../Glyph'
import { worldOf } from '../../content/cases'
import { track } from '../../analytics'
import './ProjectSheet.css'

interface ProjectSheetProps {
  project: Project
  /** catalog number, e.g. "04" */
  num: string
  next: Project
  /** in focus: video and demos run; otherwise a still stands in */
  live: boolean
}

/**
 * One project, as its own page on the floor: title, the work, the brief.
 * Video and demos only run on the sheet in focus, so nothing plays (or
 * makes sound) on a sheet you've left.
 */
export function ProjectSheet({ project, num, next, live }: ProjectSheetProps) {
  const { go } = useFloor()
  const titleId = useId()
  const pageRef = useRef<HTMLDivElement>(null)
  useSheetLights(pageRef, live)
  const poster = posterOf(project)
  const title = fullTitleOf(project)

  return (
    <div ref={pageRef} className="psheet-page" id={`work-${project.id}`} data-section={title}>
      <SheetMast
        live={live}
        meta={
          <>
            {num} / {project.category}
          </>
        }
      />

      <section className="psheet" aria-labelledby={titleId}>
        <p className="psheet__kicker">
          <b>{num}</b>
          <span>{project.category}</span>
          <span className="psheet__status">
            <span className={`psheet__pip${project.status.live ? ' is-live' : ''}`} aria-hidden="true" />
            {project.status.label}
          </span>
        </p>
        <h1 className="psheet__title" id={titleId} tabIndex={-1}>
          <span className="psheet__name">
            <span className={project.keepCase ? 'keep-case' : undefined}>{project.title}</span>
            {project.titleEm ? (
              <>
                {' '}
                <em>{project.titleEm}</em>
              </>
            ) : null}
          </span>
          <span className="visually-hidden">: </span>
          <span className="psheet__what">{project.what}</span>
        </h1>
        <p className="psheet__tag">{project.tagline}</p>

        {project.links?.length ? (
          // the live thing, one click from the title
          <ul className="psheet__links" aria-label={`${title} online`}>
            {project.links.map((link, i) => (
              <li key={link.href}>
                <a
                  className={`pill${i === 0 ? ' pill--amber' : ''}`}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={
                    link.href.includes('linkedin.com/in/')
                      ? () => track('contact_click', { from: `project: ${project.id}` })
                      : undefined
                  }
                >
                  {link.label}
                  <span aria-hidden="true"> ↗</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        {hasMedia(project) ? (
          <div className="psheet__media glass">
            <GlassPanes world={worldOf(project.id)} seed={Number(num)} live={live} />
            {live ? (
              <ProjectMedia project={project} />
            ) : poster ? (
              <img className="psheet__poster" src={poster} alt="" loading="lazy" decoding="async" />
            ) : (
              <div className="psheet__poster psheet__poster--type" aria-hidden="true">
                <span>{project.title}</span>
              </div>
            )}
          </div>
        ) : null}

        <dl className="psheet__brief">
          <div>
            <dt>Problem</dt>
            <dd>{project.brief.problem}</dd>
          </div>
          <div>
            <dt>Build</dt>
            <dd>{project.brief.pipeline}</dd>
          </div>
          <div>
            <dt>Milestone</dt>
            <dd>{project.brief.milestone}</dd>
          </div>
        </dl>

        {project.companion ? (
          <section className="psheet__book">
            <img src={project.companion.src} alt={project.companion.alt} width={640} height={960} loading="lazy" decoding="async" />
            <div>
              <h2>{project.companion.heading}</h2>
              <p>{project.companion.text}</p>
            </div>
          </section>
        ) : null}

        {project.editions ? (
          <section className="psheet__editions">
            <h2>{project.editions.heading}</h2>
            <p>{project.editions.intro}</p>
            <ul>
              {project.editions.runs.map((run) => (
                <li key={run.name}>
                  <h3>{run.name}</h3>
                  <p>{run.what}</p>
                  <p className="psheet__price">{run.price}</p>
                </li>
              ))}
            </ul>
            <p className="psheet__note">{project.editions.note}</p>
            {project.editions.maker ? <EditionMaker /> : null}
          </section>
        ) : null}

        <dl className="psheet__spec">
          <div>
            <dt>Role</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>Pipeline</dt>
            <dd>
              <ul className="psheet__chain">
                {project.pipeline.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <nav className="psheet__nav" aria-label="Next">
          <button type="button" className="pill" onClick={(e) => go('home', e.currentTarget, { direct: true })}>
            <span aria-hidden="true">← </span>Index
          </button>
          <button type="button" className="pill pill--amber" onClick={(e) => go(next.id, e.currentTarget, { direct: true })}>
            Next: {fullTitleOf(next)}
            <span aria-hidden="true"> →</span>
          </button>
        </nav>
        <GlyphMark id={project.id} />
      </section>
    </div>
  )
}
