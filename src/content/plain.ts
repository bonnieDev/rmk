import { projectGroups, projects, type Project } from '../data/projects.ts'
import { HONEST_MIDDLE, HONEST_MIDDLE_INTRO, HOW_I_WORK } from './how.ts'

/**
 * The site in plain HTML, written into index.html at build time (vite.config.ts)
 * from projects.ts, so it can't fall behind. It is for whatever doesn't run
 * JavaScript: AI tools, some search engines, a blocked script. With JavaScript
 * it is never shown, and React replaces it.
 * Only what the site itself says: no email, no employers, no Easter egg.
 */
const SITE = 'https://rmk.systems/'
const LINKEDIN = 'https://www.linkedin.com/in/rmksystems'
const CIRKITREE = 'https://cirkitree.xyz/'
/** The same ID Cirkitree uses, so search engines know both sites mean one person */
const PERSON = `${SITE}#bonnie-remeika`

/** Home's intro and the About lines: change them when Home or About changes */
const INTRO = [
  'Visual designer, systems builder. Ravenna, Ohio.',
  'I work on both sides of the line between design and engineering, and I don’t hand off in the middle.',
]
const ABOUT = [
  'Visual designer, art director and creative technologist. Art direction, brand, motion, audio, generative AI, front-end, agile and root cause analysis. 30 years of work and 8 provisional patents. Open to new roles: remote, hybrid or on-site, and open to relocating for the right role.',
  'I design it. I build it. If I don’t know how yet, give me a minute.',
]

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const nameOf = (p: Project) => [p.title, p.titleEm].filter(Boolean).join(' ')

/** Every picture and video the project shows, by what it shows (its alt text) */
const pictures = (p: Project) => [
  ...(p.stills ?? []).map((s) => ({ kind: s.video || s.clip ? 'Video' : 'Picture', caption: s.caption, alt: s.alt })),
  ...(p.companion ? [{ kind: 'Picture', caption: p.companion.heading, alt: p.companion.alt }] : []),
]

const entry = (p: Project) => {
  const pics = pictures(p)
  return `
          <li>
            <article id="${p.id}">
            <h4><a href="/#${p.id}">${esc(nameOf(p))}</a>: ${esc(p.what)}</h4>
            <p>${esc(p.tagline)}</p>
            <p>${esc(p.category)} · ${esc(p.year)} · ${esc(p.status.label)}${(p.links ?? [])
              .map((l) => ` · <a href="${esc(l.href)}">${esc(l.label)}</a>`)
              .join('')}</p>
            <p>My part: ${esc(p.role)}. Built with: ${esc(p.pipeline.join(', '))}.</p>
            <p>The problem: ${esc(p.brief.problem)}</p>
            <p>How it works: ${esc(p.brief.pipeline)}</p>
            <p>Where it stands: ${esc(p.brief.milestone)}</p>${
              p.editions
                ? `
            <p>${esc(p.editions.heading)} ${esc(p.editions.intro)}</p>
            <ul>${p.editions.runs.map((r) => `<li>${esc(r.name)}: ${esc(r.what)} ${esc(r.price)}.</li>`).join('')}</ul>
            <p>${esc(p.editions.note)}</p>`
                : ''
            }${
              p.companion
                ? `
            <p>${esc(p.companion.heading)}: ${esc(p.companion.text)}</p>`
                : ''
            }${
              pics.length
                ? `
            <p>What the pictures show:</p>
            <ul>${pics.map((x) => `<li>${x.kind}, “${esc(x.caption)}”: ${esc(x.alt)}</li>`).join('')}</ul>`
                : ''
            }
            </article>
          </li>`
}

export const plainPage = () => `<main id="plain">
      <h1>Bonnie Caroline Remeika</h1>
${INTRO.map((t) => `
      <p>${esc(t)}</p>`).join('')}
      <h2>The work</h2>${projectGroups
        .map(
          (g) => `
      <h3>${esc(g.label)}</h3>
      <ul>${projects
        .filter((p) => p.group === g.id)
        .map(entry)
        .join('')}
      </ul>`,
        )
        .join('')}
      <h2>About</h2>
${ABOUT.map((t) => `
      <p>${esc(t)}</p>`).join('')}
      <h3>How I work</h3>
      <ul>${HOW_I_WORK.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <h3>The honest middle</h3>
      <p>${esc(HONEST_MIDDLE_INTRO)}</p>
      <table>
        <thead><tr><th scope="col">Area</th><th scope="col">What I can do</th><th scope="col">Where it stops</th></tr></thead>
        <tbody>${HONEST_MIDDLE.map((r) => `<tr><th scope="row">${esc(r.area)}</th><td>${esc(r.can)}</td><td>${esc(r.stops)}</td></tr>`).join('')}</tbody>
      </table>
      <ul>
        <li><a href="${LINKEDIN}" rel="me">Message me on LinkedIn</a></li>
        <li><a href="/bonnie-remeika-resume.pdf">Résumé (PDF)</a></li>
        <li><a href="/bonnie-remeika-portfolio.pdf">Mini portfolio (PDF)</a></li>
        <li><a href="${CIRKITREE}" rel="me">Cirkitree, a plain index of my work</a></li>
        <li><a href="/walls/">bareMETAL on brushed aluminum, for interiors</a></li>
      </ul>
    </main>`

const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE}#site`,
      url: SITE,
      name: 'rmk.systems',
      author: { '@id': PERSON },
    },
    {
      '@type': 'Person',
      '@id': PERSON,
      name: 'Bonnie Caroline Remeika',
      alternateName: ['Bonnie Remeika', 'Bonnie C. Remeika'],
      jobTitle: ['Visual designer', 'Art director', 'Creative technologist'],
      url: SITE,
      image: `${SITE}bonnie-remeika.jpg`,
      address: { '@type': 'PostalAddress', addressLocality: 'Ravenna', addressRegion: 'OH', addressCountry: 'US' },
      sameAs: [CIRKITREE, LINKEDIN, 'https://github.com/bonnieDev'],
    },
    {
      '@type': 'ItemList',
      name: 'Work by Bonnie Caroline Remeika',
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'CreativeWork',
          '@id': `${SITE}#${p.id}`,
          url: `${SITE}#${p.id}`,
          name: nameOf(p),
          description: `${p.what}. ${p.tagline}`,
          creator: { '@id': PERSON },
        },
      })),
    },
  ],
}

/** Goes in <head>. The class hides the plain page before anything is drawn */
export const plainHead = () => `<script>document.documentElement.classList.add('js')</script>
    <style>
      /* Flyli, from tokens.css (fallbacks in case the stylesheet doesn't load) */
      .js #plain { display: none; }
      html:not(.js) body { background: var(--lw-void, #020408); }
      #plain { max-width: 44rem; margin: 0 auto; padding: 48px 20px; color: var(--lw-text, #f8fafc); background: var(--lw-void, #020408); font: 17px/1.6 Inter, system-ui, sans-serif; }
      #plain :is(h1, h2, h4) { font-family: "industry-inc-base", Archivo, Impact, sans-serif; font-weight: 400; font-synthesis: none; text-transform: uppercase; letter-spacing: 0.02em; line-height: 1.05; }
      #plain h1 { font-size: 2.5rem; }
      #plain h2 { font-size: 1.75rem; border-top: 1px solid var(--lw-border, rgba(255,255,255,.14)); padding-top: 24px; }
      #plain h3 { font: 700 0.8rem/1.4 'Space Mono', ui-monospace, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: var(--lw-text-muted, #94a3b8); }
      #plain h4 { font-size: 1.35rem; }
      #plain a { color: var(--lw-amber, #f59e0b); text-underline-offset: 3px; }
      #plain a:focus-visible { outline: 2px solid var(--lw-amber, #f59e0b); outline-offset: 3px; }
      #plain article { border-left: 1px solid var(--lw-border, rgba(255,255,255,.14)); padding-left: 16px; }
      #plain > ul, #plain article ul { padding-left: 1.2em; }
      #plain > ul > li, #plain li > article { margin: 0 0 28px; }
      #plain li li { margin: 0 0 6px; color: var(--lw-text-muted, #94a3b8); }
      #plain :is(h1, h2, h3, h4, p) { margin: 0 0 8px; }
      #plain :is(h2, h3) { margin-top: 40px; }
    </style>
    <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
  </head>`

/** The same site as Markdown, served at /llms.txt for AI tools (vite.config.ts) */
export const plainMarkdown = () => {
  const md = (p: Project) => {
    const pics = pictures(p)
    return [
      `### ${nameOf(p)}: ${p.what}`,
      '',
      p.tagline,
      '',
      `- ${p.category} · ${p.year} · ${p.status.label}`,
      `- Page: ${SITE}#${p.id}`,
      ...(p.links ?? []).map((l) => `- ${l.label}: ${l.href.startsWith('/') ? SITE + l.href.slice(1) : l.href}`),
      `- My part: ${p.role}`,
      `- Built with: ${p.pipeline.join(', ')}`,
      '',
      `**The problem.** ${p.brief.problem}`,
      '',
      `**How it works.** ${p.brief.pipeline}`,
      '',
      `**Where it stands.** ${p.brief.milestone}`,
      ...(p.editions
        ? ['', `**${p.editions.heading}** ${p.editions.intro}`, '', ...p.editions.runs.map((r) => `- ${r.name}: ${r.what} ${r.price}.`), '', p.editions.note]
        : []),
      ...(p.companion ? ['', `**${p.companion.heading}.** ${p.companion.text}`] : []),
      ...(pics.length ? ['', 'What the pictures show:', '', ...pics.map((x) => `- ${x.kind}, “${x.caption}”: ${x.alt}`)] : []),
      '',
    ].join('\n')
  }
  return [
    '# rmk.systems: Bonnie Caroline Remeika',
    '',
    `> ${INTRO.join(' ')}`,
    '',
    'The live site is an interactive, animated React app; this file is the same work in plain text. Each project has its own page on the site (linked below).',
    '',
    ...projectGroups.flatMap((g) => [`## ${g.label}`, '', ...projects.filter((p) => p.group === g.id).map(md)]),
    '## About',
    '',
    ...ABOUT.map((a) => `${a}\n`),
    '### How I work',
    '',
    ...HOW_I_WORK.map((h) => `- ${h}`),
    '',
    '### The honest middle',
    '',
    HONEST_MIDDLE_INTRO,
    '',
    '| Area | What I can do | Where it stops |',
    '| --- | --- | --- |',
    ...HONEST_MIDDLE.map((r) => `| ${r.area} | ${r.can} | ${r.stops} |`),
    '',
    '## Links',
    '',
    `- LinkedIn: ${LINKEDIN}`,
    `- Résumé (PDF): ${SITE}bonnie-remeika-resume.pdf`,
    `- Mini portfolio (PDF): ${SITE}bonnie-remeika-portfolio.pdf`,
    `- Cirkitree, a plain index of my work: ${CIRKITREE}`,
    `- bareMETAL on brushed aluminum, for interiors: ${SITE}walls/`,
    '',
  ].join('\n')
}
