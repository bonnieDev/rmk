import { projectGroups, projects, type Project } from '../data/projects.ts'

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

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const nameOf = (p: Project) => [p.title, p.titleEm].filter(Boolean).join(' ')

const entry = (p: Project) => `
          <li>
            <h4><a href="/#${p.id}">${esc(nameOf(p))}</a>: ${esc(p.what)}</h4>
            <p>${esc(p.tagline)}</p>
            <p>${esc(p.status.label)}${(p.links ?? [])
              .map((l) => ` · <a href="${esc(l.href)}">${esc(l.label)}</a>`)
              .join('')}</p>
          </li>`

export const plainPage = () => `<main id="plain">
      <h1>Bonnie Caroline Remeika</h1>
      <p>Visual designer, systems builder. Ravenna, Ohio.</p>
      <p>I work on both sides of the line between design and engineering, and I don’t hand off in the middle.</p>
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
      <p>Visual designer, art director and creative technologist. Art direction, brand, motion, audio, generative AI, front-end, agile and root cause analysis. 30 years of work and 8 provisional patents. Open to new roles.</p>
      <p>I design it. I build it. If I don’t know how yet, give me a minute.</p>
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
      .js #plain { display: none; }
      #plain { max-width: 44rem; margin: 0 auto; padding: 48px 20px; color: #f8fafc; font: 17px/1.6 Inter, system-ui, sans-serif; }
      #plain a { color: #22d3ee; }
      #plain li { margin: 0 0 20px; }
      #plain :is(h1, h2, h3, h4, p) { margin: 0 0 8px; }
      #plain :is(h2, h3) { margin-top: 40px; }
    </style>
    <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
  </head>`
