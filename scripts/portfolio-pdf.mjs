/**
 * Makes public/bonnie-remeika-portfolio.pdf, the mini portfolio behind the
 * briefcase in the header. The words and pictures come from src/data/projects.ts,
 * so run it again after changing a project that's in it:
 *   node scripts/portfolio-pdf.mjs       (needs Playwright and the internet, for the fonts)
 */
import { createRequire } from 'node:module'
import { execSync } from 'node:child_process'
import { statSync, writeFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { projects } from '../src/data/projects.ts'
import { HEAD_PATH } from '../src/components/Rabbit/art.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const require = createRequire(import.meta.url)
let chromium
try {
  ;({ chromium } = require('playwright'))
} catch {
  ;({ chromium } = require(execSync('npm root -g').toString().trim() + '/playwright'))
}

/** One page each, in this order: the project, its big picture, and up to two small ones */
const FEATURED = [
  ['aether-command', '/projects/aether-command/ghost-still-2.jpg', '/projects/aether-command/ghost-still-3.jpg', '/projects/aether-command/ghost-still-1.jpg'],
  ['bounce-cal', '/projects/bounce-cal/bounce-cal-bounce.jpg'],
  ['bare-metal', '/projects/bare-metal/monad-steel.jpg', '/projects/bare-metal/hotel.jpg', '/projects/bare-metal/customizer.jpg'],
  ['snbn', '/projects/snbn/cover.jpg'],
  ['kitty-n-pip', '/projects/kitty-n-pip/storyboard.jpg', '/projects/kitty-n-pip/turnarounds.jpg', '/projects/kitty-n-pip/viewmaster.jpg'],
]
/** One page together */
const MORE = [
  ['litsteel', '/projects/litsteel/cover.jpg'],
  ['otherly', '/projects/otherly/collections.jpg'],
  ['digital-decoder', '/projects/cases/digital-decoder.jpg'],
  ['bunny-anarchy', '/projects/bunny-anarchy/hero.jpg'],
  ['cher-bomba', '/projects/cases/cher-bomba.jpg'],
  ['color-dance', '/projects/cases/color-dance.jpg'],
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const find = (id) => projects.find((p) => p.id === id)
const nameOf = (p) => [p.title, p.titleEm].filter(Boolean).join(' ')
const urlOf = (p) => `https://rmk.systems/#${p.id}`
/** Pictures go in at print size, not full size, so the file is easy to email */
const pic = (src, w) =>
  `data:image/jpeg;base64,${execSync(
    `ffmpeg -v error -i "${root}public${src}" -vf "scale='min(${w},iw)':-2" -q:v 4 -f image2pipe -c:v mjpeg -`,
    { maxBuffer: 1 << 26 },
  ).toString('base64')}`
const altOf = (p, src) => esc(p.stills?.find((s) => s.src === src)?.alt ?? `${nameOf(p)}: ${p.what}`)
const img = (p, src, w) => `<img src="${pic(src, w)}" alt="${altOf(p, src)}">`

const page = ([id, big, ...small], i) => {
  const p = find(id)
  return `<section class="page work${small.length ? '' : ' work--one'}">
    <div class="work__text">
      <p class="meta">${String(i + 1).padStart(2, '0')} / ${esc(p.status.label)}</p>
      <h2 class="${p.keepCase ? 'keep' : ''}">${esc(nameOf(p))}</h2>
      <p class="what">${esc(p.what)}</p>
      <p>${esc(p.tagline)}</p>
      <h3>Why</h3>
      <p>${esc(p.brief.problem)}</p>
      <h3>What I did</h3>
      <p>${esc(p.role)}</p>
      <p class="see"><a href="${urlOf(p)}">See it at rmk.systems/#${p.id}</a></p>
    </div>
    <div class="work__pics">
      <div class="big">${img(p, big, 1600)}</div>
      ${small.length ? `<div class="small">${small.map((s) => `<div>${img(p, s, 800)}</div>`).join('')}</div>` : ''}
    </div>
  </section>`
}

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Bonnie Caroline Remeika: mini portfolio</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Inter:wght@400;500;600&family=Space+Mono&display=block">
<style>
@page { size: 1280px 720px; margin: 0 }
* { box-sizing: border-box; margin: 0 }
html { print-color-adjust: exact; -webkit-print-color-adjust: exact }
body { font: 400 17px/1.5 Inter; color: #f8fafc; background: #06090f }
.page { position: relative; width: 1280px; height: 720px; overflow: hidden; break-after: page; background: linear-gradient(115deg, #0b101a, #06090f 55%, #020408) }
.page:last-child { break-after: auto }
h1, h2 { font: 800 50px/1 Archivo; font-stretch: 78%; text-transform: uppercase; text-wrap: balance }
h2.keep { text-transform: none }
h3 { margin: 20px 0 4px; font: 400 13px/1.3 'Space Mono'; letter-spacing: .08em; text-transform: uppercase; color: #f59e0b }
a { color: inherit; text-underline-offset: 4px; text-decoration-color: #f59e0b }
img { display: block; width: 100%; height: 100%; object-fit: cover }
.meta { font: 400 13px/1.3 'Space Mono'; letter-spacing: .08em; text-transform: uppercase; color: #94a3b8 }

.slab { position: absolute; left: 0; top: 0; height: 112px; width: 178px; background: #dfe6ee; clip-path: polygon(0 0, calc(100% - 42px) 0, 100% 100%, 0 100%) }
.slab svg { position: absolute; left: 40px; top: 6px; height: 100px }
.cover__pic { position: absolute; left: 660px; top: 0; right: 0; bottom: 0 }
.cover__pic::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #06090f, #06090f00 45%) }
.cover__pic img { object-position: 42% 50% }
.cover__text { position: absolute; left: 64px; top: 164px; width: 640px }
.cover__name { font: 700 28px/1.2 Archivo; margin-bottom: 18px }
.cover__text h1 { font-size: 84px; line-height: .94; padding-left: 22px; border-left: 4px solid #f59e0b }
.cover__text h1 em { font-style: normal; color: #f59e0b }
.cover__text .lede { margin-top: 24px; max-width: 580px; font-size: 20px }
.cover__foot { position: absolute; left: 64px; bottom: 48px; font-weight: 500 }

.work { display: grid; grid-template-columns: 420px 1fr; gap: 48px; padding: 56px 56px 56px 64px }
.work__text { align-self: center }
.work h2 { margin: 12px 0 14px }
.what { margin-bottom: 12px; font: 700 23px/1.2 Archivo; color: #f59e0b; text-wrap: balance }
.see { margin-top: 24px; font-weight: 600 }
.work__pics { display: grid; grid-template-rows: 1fr 190px; gap: 14px; min-height: 0 }
.work--one .work__pics { grid-template-rows: auto; align-content: center }
.big, .small > div, .more__pic { min-height: 0; overflow: hidden; border: 1px solid #ffffff24 }
.big img[alt*=toryboard] { object-fit: contain }
.small { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; min-height: 0 }
.work--one .big img { height: auto }

.more { display: flex; flex-direction: column; justify-content: center; padding: 48px 64px }
.more ul { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px 26px; padding: 0; margin-top: 22px; list-style: none }
.more__pic { height: 172px }
.more li h3 { margin: 10px 0 2px; font: 700 20px/1.2 Archivo; letter-spacing: 0; text-transform: none; color: #f8fafc }
.more li p { font-size: 15px; line-height: 1.4; color: #cbd5e1 }

.me { display: grid; grid-template-columns: 330px 1fr; gap: 64px; padding: 64px }
.me__pic { height: 520px; align-self: center; border: 1px solid #ffffff24; overflow: hidden }
.me__text { align-self: center; font-size: 19px }
.me__text p + p { margin-top: 14px }
.me__text h2 { margin-bottom: 22px }
.me__links { display: grid; gap: 6px; margin-top: 28px !important; font-weight: 600 }
</style></head><body>
<section class="page">
  <div class="cover__pic">${img(find('aether-command'), '/projects/aether-command/ghost-still-2.jpg', 1441)}</div>
  <div class="slab"><svg viewBox="4 4 556 518" role="img" aria-label="Jagged Rabbit"><g fill="#fff"><ellipse cx="123" cy="381" rx="29" ry="49" transform="rotate(14 123 381)"/><ellipse cx="53" cy="372" rx="18" ry="38" transform="rotate(14 53 372)"/></g><path fill="#22d3ee" stroke="#22d3ee" stroke-width="3" d="M312 74L222 161L181 261L225 188L222 214L268 157L245 161ZM460 105L408 135L316 193L177 330L187 360L295 235L280 280L378 217L325 215Z"/><path fill="#020408" fill-rule="evenodd" d="${HEAD_PATH}"/></svg></div>
  <div class="cover__text">
    <p class="cover__name">Bonnie Caroline Remeika</p>
    <h1>Visual designer, <em>systems builder.</em></h1>
    <p class="lede">I work on both sides of the line between design and engineering, and I don’t hand off in the middle.</p>
  </div>
  <p class="cover__foot">Mini portfolio · <a href="https://rmk.systems/">rmk.systems</a></p>
</section>
${FEATURED.map(page).join('\n')}
<section class="page more">
  <h2>More at rmk.systems</h2>
  <ul>${MORE.map(([id, src]) => {
    const p = find(id)
    return `<li><div class="more__pic">${img(p, src, 800)}</div><h3><a href="${urlOf(p)}">${esc(nameOf(p))}</a></h3><p>${esc(p.what)}</p></li>`
  }).join('')}</ul>
</section>
<section class="page me">
  <div class="me__pic"><img src="${pic('/bonnie-remeika.jpg', 640)}" alt="Portrait of Bonnie Caroline Remeika"></div>
  <div class="me__text">
    <h2>What it’s like to work with me</h2>
    <p>I start with your spec, not a feeling. Every spec is a challenge: whatever the rules of that world are, what can we make in there?</p>
    <p>I’ll show you something early, because I’d rather react to something real than talk about something perfect. Talk straight with me, and I’ll talk straight with you.</p>
    <p>I design and I build, so I know what I’m asking for. 30 years of work, 8 provisional patents, and I’m open to new roles.</p>
    <p class="me__links">
      <a href="https://www.linkedin.com/in/rmksystems">Message me: linkedin.com/in/rmksystems</a>
      <a href="https://rmk.systems/bonnie-remeika-resume.pdf">Résumé: rmk.systems/bonnie-remeika-resume.pdf</a>
      <a href="https://rmk.systems/">Play with the work: rmk.systems</a>
    </p>
  </div>
</section>
</body></html>`

const tmp = `${root}scripts/portfolio.local.html`
writeFileSync(tmp, html)
const browser = await chromium.launch()
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  await p.goto(`file://${tmp}`, { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  const fonts = await p.evaluate(() => ['Archivo', 'Inter', 'Space Mono'].filter((f) => ![...document.fonts].some((x) => x.family.replace(/"/g, '') === f && x.status === 'loaded')))
  if (fonts.length) throw new Error(`These fonts didn't load: ${fonts}`)
  const over = await p.evaluate(() => [...document.querySelectorAll('.page')].flatMap((s, i) => (s.scrollHeight > 720 || [...s.children].some((c) => c.getBoundingClientRect().bottom > s.getBoundingClientRect().bottom + 1 || c.getBoundingClientRect().top < s.getBoundingClientRect().top - 1) ? [i + 1] : [])))
  if (over.length) throw new Error(`Too much text on page ${over}`)
  const out = `${root}public/bonnie-remeika-portfolio.pdf`
  await p.pdf({ path: out, width: '1280px', height: '720px', printBackground: true, tagged: true, outline: true })
  console.log(out, Math.round(statSync(out).size / 1024) + ' KB')
} finally {
  await browser.close()
  rmSync(tmp)
}
