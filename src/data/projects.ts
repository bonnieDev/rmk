/** The four accent hues of the mark. Status + live state only — never decoration. */
export type ProjectAccent = 'yellow' | 'coral' | 'cyan' | 'magenta'

/** Colors the RMK mark adopts when this entry is hovered or opened */
export interface LogoPalette {
  ink: string
  accents: string[]
}

/** Structured micro-case-brief. Replaces the old dead-end modal. */
export interface ProjectBrief {
  /** The technical problem the work exists to solve */
  problem: string
  /** How it is actually built — the pipeline, in prose */
  pipeline: string
  /** Where it stands right now */
  milestone: string
}

/** One still in a project's gallery */
export interface ProjectStill {
  src: string
  /** Describes what the image shows — read aloud by screen readers */
  alt: string
  /** Short label for the caption bar */
  caption: string
  /**
   * Optional Cloudflare Stream iframe src: this gallery item is a video.
   * `src` is then its thumbnail, and `alt` names the video.
   */
  video?: string
  /**
   * Optional silent clip hosted here (mp4). It loops by itself with the
   * browser's own pause control; under reduced motion it waits for Play.
   * `src` is its first picture, and `alt` says what happens in it.
   */
  clip?: string
}

/** How a piece of work is sold, in numbered runs like prints (Flyli) */
export interface ProjectEditions {
  heading: string
  intro: string
  runs: { name: string; what: string; price: string }[]
  note: string
  /** Adds the "make up your own" tool under it (Flyli) */
  maker?: boolean
}

/** Something that goes with the project, with its picture (SNBN's book) */
export interface ProjectCompanion {
  heading: string
  text: string
  src: string
  alt: string
}

export interface ProjectStatus {
  label: string
  accent: ProjectAccent
  /** Pulsing pip — reserved for work that is actively running */
  live?: boolean
}

/** Which part of the index a project sits in, in this order */
export type ProjectGroup = 'interfaces' | 'themes' | 'access' | 'creative'

export const projectGroups: { id: ProjectGroup; label: string }[] = [
  { id: 'interfaces', label: 'Complex interfaces' },
  { id: 'themes', label: 'Themes' },
  { id: 'access', label: 'Accessibility' },
  { id: 'creative', label: 'Creative work' },
]

export interface Project {
  id: string
  group: ProjectGroup
  title: string
  titleEm?: string
  /** The name is written in its own capitals (bareMETAL): the site's all-caps leave it alone */
  keepCase?: boolean
  /** Catalog classification, e.g. ORIGINAL IP — rendered as `01 / ORIGINAL IP` */
  category: string
  /** What it is, in plain words. Shown big, with the name small above it */
  what: string
  tagline: string
  role: string
  /** Pipeline / tools, rendered as a delimited technical chain */
  pipeline: string[]
  status: ProjectStatus
  /** Machine-readable year for <time datetime> */
  year: string
  brief: ProjectBrief
  /** Extra sections under the brief */
  editions?: ProjectEditions
  companion?: ProjectCompanion
  logoPalette: LogoPalette
  /** Optional still cover image, shown in the expanded drawer */
  cover?: string
  /** Optional set of stills — first is shown, thumbnails swap it in place */
  stills?: ProjectStill[]
  /** Optional live demo (iframe) — e.g. Kinedic Bloom autoplay loop */
  demoEmbed?: string
  /**
   * Optional Cloudflare Stream (or similar) iframe src.
   * Use query params for behavior, e.g. autoplay + muted, no loop.
   */
  videoEmbed?: string
  /** The video has its own soundtrack: it loops muted, with a sound toggle */
  videoSound?: boolean
  /** Credit shown in the video's caption, e.g. the composer */
  videoCredit?: string
  /** Still shown in the player before the video starts, e.g. '/bombaStill.jpg' */
  videoPoster?: string
  /** Live sites and pages, shown as buttons right under the title; the first is the main one */
  links?: { href: string; label: string }[]
}

/* Mark base — warm off-white, never pure white */
const BASE = '#f3f2ef'

/**
 * Mark palette — one accent: amber, plus a deeper copper and a quiet grey.
 * The keys are the old hue names so each project's mix still reads; every
 * value is on the site's single-accent palette.
 */
const MARK = {
  cyan: '#f2a93b',
  blue: '#f7c271',
  copper: '#c9772f',
  pale: '#d6d5d1',
} as const

/**
 * Portfolio index — edit this list to reshuffle, rename, or extend the catalog.
 * Order here drives the printed index numbers (01, 02, 03 …).
 */
export const projects: Project[] = [
  {
    id: 'aether-command',
    group: 'interfaces',
    title: 'Aether',
    titleEm: 'Command',
    category: 'SYSTEM ARCHITECTURE',
    what: 'An AI research tool for genetic history',
    tagline:
      'A research interface for reasoning with AI across 12,000+ years of genetic and migration data — the person controls what the model can see.',
    role: 'Art direction · Product design · Front-end · AI',
    pipeline: ['Next.js', 'deck.gl globe', 'Supabase', 'Agentic crew'],
    status: { label: 'In use · patent pending', accent: 'cyan', live: true },
    year: '2026',
    brief: {
      problem:
        'Archaeogenetic data is too large to read and too sparse to trust blindly. Handing an entire corpus to a model produces confident nonsense; the researcher needs to decide what enters the context window, and to see that decision on screen.',
      pipeline:
        'Ancient DNA samples render on a deck.gl globe filtered by a time scrubber, so the visible set is the queried set. A crew of voiced agents narrates guided investigations over that scope, with each claim tied back to the samples on screen.',
      milestone:
        'In active research use. Guided investigation shipped end to end; provisional patent filed on the interaction model.',
    },
    stills: [
      {
        src: '/projects/aether-command/ghost-still-2.jpg',
        caption: 'Globe · 14,753 nodes',
        alt: 'The Aether Command globe: 14,753 ancient DNA samples glow as colored nodes over the night side of the Earth, trade-route arcs orbit it, and the command sidebar and time scrubber frame the view.',
      },
      {
        src: '/projects/aether-command/ghost-still-3.jpg',
        caption: 'Flashlight · two lit areas',
        alt: 'Flashlight mode: the globe is dimmed except two lit circles that reveal clusters of ancient DNA samples around the Black Sea and the Levant, with a signal-threshold note and the flash search panel open.',
      },
      {
        src: '/projects/aether-command/ghost-still-1.jpg',
        caption: 'Entry screen',
        alt: 'The Ghost Crown entry screen: the Ghost Crown wordmark, a quote in English and Lithuanian over a blurred golden crown, and the Aether Command sign-in panel.',
      },
    ],
    links: [{ href: 'https://www.ghostcrown.co/', label: 'Visit ghostcrown.co' }],
    logoPalette: { ink: BASE, accents: [MARK.cyan, MARK.blue, MARK.pale] },
  },
  {
    id: 'bare-metal',
    group: 'interfaces',
    title: 'bareMETAL',
    keepCase: true,
    category: 'GENERATIVE DESIGN',
    what: 'Real equations you can shape and wear',
    tagline:
      'Physics and math, drawn by code. Move a slider and the equation redraws itself; lock it, and that shape is yours alone.',
    role: 'Concept · Tagline · Art direction · Generative design · Interaction design · Front-end · Built with Gemini and Claude Code',
    pipeline: ['JavaScript math engines', 'Print-ready SVG', 'SHA-256 edition IDs', 'Shopify OS 2.0 theme'],
    status: { label: 'On sale at otherly.shop', accent: 'yellow', live: true },
    year: '2026',
    brief: {
      problem:
        'Most science shirts are jokes or decoration. I wanted plates an engineer or a physicist would wear because the math is right, and a way for anyone to make one that nobody else has.',
      pipeline:
        'Each plate sets a real equation beside the shape it describes: the Lorenz attractor, quantum states, Fourier series, entanglement, the Game of Life. Every one runs on its own JavaScript engine over a shared core, and draws print-ready vector art in the browser as the sliders move. In a Singular Edition the settings are hashed into an ID such as EIG-85B99E4C: the same settings always give the same ID, so two different editions can’t share one. The engines hold line weights and colors to what a press can print. It all sits in the Otherly theme, built to WCAG 2.2 AA.',
      milestone:
        'On sale now: eleven designs on tees, hoodies, mugs and brushed aluminum plates. Buy one as it is, or change the numbers and make a one-of-one.',
    },
    editions: {
      heading: 'The equation is universal. The configuration is yours.',
      intro:
        'I wrote that line, and it’s also how the collection is sold. Everyone can own the equation. Only you can own your version of it.',
      runs: [
        { name: 'Core Edition', what: 'The original plate, as I drew it, on tees, hoodies, mugs and brushed aluminum.', price: 'Classic tees from $32' },
        { name: 'Singular Edition', what: 'Move the sliders until it’s yours, then lock it. The ID printed with it records the settings you chose.', price: 'One of one, $64' },
      ],
      note: 'Both are on sale now at otherly.shop.',
    },
    stills: [
      {
        src: '/projects/bare-metal/customizer.jpg',
        clip: '/projects/bare-metal/customizer.mp4',
        caption: 'Define your state',
        alt: 'Silent screen recording of the Singular Edition page. The EIGENSTATE plate changes color, then its wireframe cube turns and rebuilds with each press of Randomize and each slider, and the equation and configuration ID under it change to match.',
      },
      {
        src: '/projects/bare-metal/hotel.jpg',
        caption: 'Brushed aluminum, pictured in a hotel lobby',
        alt: 'A 3D rendering of a hotel lobby at night. Three brushed aluminum plates hang in a row over a green velvet sofa, each under its own light: ATTRACTOR in black, GENERATED in silver and MONAD in black.',
      },
      {
        src: '/projects/bare-metal/plates.jpg',
        caption: 'Eight of the plates',
        alt: 'Eight poster plates in navy, black, pink, olive and white: MONAD, EIGENSTATE, ATTRACTOR, GENERATED, SIMULATED, DECOMPOSED, NON-LOCAL and FOURIER, each a fine line drawing with its equation beside it.',
      },
      {
        src: '/projects/bare-metal/attractor.jpg',
        caption: 'ATTRACTOR',
        alt: 'The ATTRACTOR plate: the two looping wings of the Lorenz attractor in chalk white on near-black, with its three equations in the lower left corner.',
      },
      {
        src: '/projects/bare-metal/monad-steel.jpg',
        caption: 'MONAD, pictured in steel',
        alt: 'The MONAD plate engraved in a slab of heat-stained brushed steel against a concrete wall: a cube inside a six-pointed star, with the monad laws in the corners.',
      },
      {
        src: '/projects/bare-metal/loft.jpg',
        caption: 'The equation is universal',
        alt: 'An industrial loft with windows of amber, green and blue glass, each pane etched with a geometric figure. Their colored light falls across the floor and a steel wall that reads Otherly bareMETAL, The equation is universal.',
      },
    ],
    links: [
      { href: 'https://otherly.shop/collections/the-bare-metal-series', label: 'Shop the collection' },
      { href: 'https://otherly.shop/products/bare-metal-singular?design=attractor', label: 'Make your own' },
      { href: '/walls/', label: 'For interiors' },
    ],
    logoPalette: { ink: BASE, accents: [MARK.pale, MARK.cyan, MARK.copper] },
  },
  {
    id: 'snbn',
    group: 'interfaces',
    title: 'SNBN',
    category: 'SHOPPABLE BROADCAST',
    what: 'A cartoon shopping channel that sells real products',
    tagline:
      'Two skeletons host a 3D shopping show from Purgatory. Put a product on the show and they work it into the act, using only facts the store can back up.',
    role: 'World · Characters · Set design · Creative direction · Built with Claude Code',
    pipeline: ['React + Three.js', 'Event-driven director', 'Live store data', 'Voices + captions'],
    status: { label: 'On the air', accent: 'magenta', live: true },
    year: '2026',
    brief: {
      problem:
        'A shopping channel is fun because the hosts react. A product page just sits there. I wanted a show that could pitch whatever is in the store without anyone animating a new episode, and that would never make up a price, a discount or a countdown.',
      pipeline:
        'A director program runs the studio. Walk in, open a product or add one to the cart, and that becomes an event with a priority. The director picks a scene, checks every action against a short list of allowed ones, and lines them up so nobody talks over anybody. Open a product and the hosts drop what they’re doing to talk about it. Prices and stock come from the store at the moment they’re said. When a line has no recording, the Marketing Ghoul possesses the host and your device reads it out. The characters can’t buy anything; only your own click can. It has captions, a transcript, a pause button, and a flat version for phones that can’t run the 3D set.',
      milestone:
        'On the air at otherly.shop with real products. The one here shows the same products at today’s prices, with a pretend cart. The show is scripted today, and live AI hosts could plug into the same checks later. Next: slots for other indie makers.',
    },
    companion: {
      heading: 'It started with him',
      text: 'Doctore Yeo came first. He’s a self-help expert with no expertise, and I started writing a whole book in his voice: “Don’t Eat the Sadness.” The book isn’t finished, but the whole network grew out of him.',
      src: '/projects/snbn/book.jpg',
      alt: 'Book cover: Doctore Yeo in glowing pixel art, arms crossed in a black turtleneck, with blue glasses. It reads “Don’t Eat the Sadness, by Doctore Yeo, Ph.D. (Pretty Hilarious Dude)”.',
    },
    cover: '/projects/snbn/cover.jpg',
    demoEmbed: '/demos/snbn-live.html',
    links: [{ href: 'https://otherly.shop/pages/snbn', label: 'Watch it on otherly.shop' }],
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.pale, MARK.cyan] },
  },
  {
    id: 'lil-swaps',
    group: 'interfaces',
    title: 'lil',
    titleEm: 'swaps',
    category: 'BEHAVIOR SYSTEM',
    what: 'A card game about real climate fixes',
    tagline:
      'A collectible-card game built on current environmental research — every card is a change someone actually made, ranked by how much it measurably cut.',
    role: 'Product design · Front-end · WebGL',
    pipeline: ['React + Vite', 'WebGL card shaders', 'Research sweep', 'Voiced announcer'],
    status: { label: 'Playable build', accent: 'coral', live: true },
    year: '2026',
    brief: {
      problem:
        'Environmental advice fails in both directions: too shallow to act on, or too dependent on evidence that moves faster than anyone can follow. And acting produces no feedback — you change a habit and nothing visibly happens, so nothing sticks.',
      pipeline:
        'A research sweep distills current findings into ten ranked offenders, each carrying sourced reasoning and realistic alternatives priced in absolute footprint points. Committing one is a game action: the choice becomes a collectible whose rarity is earned by the measured reduction, dealt in WebGL with the card flip, the cut and the announcer all landing on a single frame.',
      milestone:
        'Learn → Swap → Collect playable end to end. Share, Ripple and Return designed and specified, not yet built.',
    },
    stills: [
      {
        src: '/projects/lil-swaps/lil-swaps-ui-vision.jpg',
        caption: 'UI vision',
        alt: 'The lil swaps UI vision: a small ninja mascot in a green hood stands beside an Impact Arena score of 75.1 out of 100 on a lighter-to-heavier bar, with Top Offender cards fanned out at the right. Below, Your next best move suggests swapping conventional beef, and three collectible cards offer alternatives: an uncommon plant-based option at minus 8.9 points, an epic free-range chicken at minus 6.1, and a legendary beans and legumes card at minus 7.4. A Top 10 targets list follows, led by conventional beef with what it is, why it matters, where you encounter it and how to recognize it, then a daily solo SUV commute, fast-fashion hauls and plastic bottled drinks, framed by jungle foliage and hand-lettered signs.',
      },
      {
        src: '/projects/lil-swaps/lil-swaps-built-dealt.jpg',
        caption: 'Built · a swap dealt',
        alt: 'The playable lil swaps build after one swap: the Impact Arena footprint has dropped to 73.3 out of 100 with a Latest cut of minus 11.7 points, and a small Legendary card for lentils and beans now sits in the hand, marked 1 committed. Below, Your next best move shows conventional beef at 11.7 points of the footprint, with Uncommon, Epic and Legendary swap cards.',
      },
      {
        src: '/projects/lil-swaps/lil-swaps-built-top10.jpg',
        caption: 'Built · Top 10 targets',
        alt: 'The playable lil swaps build: three swap cards for beef, each with its cut in points and a one-line reason, above the line Beef to lentils and beans, 11.7 points chopped, card added to your hand. The Top 10 targets list follows with category filters; conventional beef is marked Swapped, and the daily solo SUV commute is open to Learn why, tagged Settled science, with what it is and why it matters.',
      },
    ],
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.pale, MARK.cyan] },
  },
  {
    id: 'otherly',
    group: 'interfaces',
    title: 'Otherly',
    category: 'COMMERCE SYSTEM',
    what: 'One store for all my brands',
    tagline:
      'One Shopify store for every brand I make. Each one keeps its own look and its own voice, and they all run on a single theme.',
    role: 'Art direction · Brand · Illustration · Merch design · Interaction design · Theme architecture · Built with Claude Code',
    pipeline: ['Shopify OS 2.0 theme', 'Plain CSS role tokens', 'A look per brand', 'GA4 journeys · WCAG 2.2 AA'],
    status: { label: 'Live on otherly.shop', accent: 'magenta', live: true },
    year: '2026',
    brief: {
      problem:
        'Four brands, one store budget. Each needed its own look and voice without four Shopify stores, and the selling had to stay honest: no invented prices, no fake urgency.',
      pipeline:
        'A custom Online Store 2.0 theme in plain CSS. A product’s brand comes from a tag; shared components read role tokens; each brand look is a tokens file and a layout. Illusion leggings are one product per printed skin-tone shade, so the theme groups them by design and builds the color picker from the shades that exist. The store’s own TV network, SNBN, runs on the same products. Accessible to WCAG 2.2 AA, with consent-gated GA4 journey tagging. I drew the characters and merch in Illustrator and built it with Claude Code as my coding partner.',
      milestone:
        'Live with the Halloween drop, the SNBN studio and Skull’s stage.',
    },
    stills: [
      {
        src: '/projects/otherly/collections.jpg',
        caption: 'The collections',
        alt: 'The Collections page on otherly.shop, white type on black: a black backpack, skeleton-lace leggings worn on a city street, a cropped Bunny Anarchy hoodie and a cap with a pink rabbit mark.',
      },
      {
        src: '/projects/otherly/product.jpg',
        caption: 'A product page',
        alt: 'The True Black Poltergeist T-Shirt on otherly.shop: a black tee with a glitching pixel ghost, size buttons, a large white Add to cart button and three suggested products beside it.',
      },
      {
        src: '/projects/skull-and-beau/night-shop.jpg',
        caption: 'The store stays in color',
        alt: 'A wide shot of the SNBN studio in night-vision grey while the real store panel beside it stays in full color, showing a camo crop tee with its price and options.',
      },
    ],
    links: [
      { href: 'https://otherly.shop/', label: 'Visit otherly.shop' },
      { href: 'https://otherly.shop/pages/snbn', label: 'Watch SNBN' },
    ],
    logoPalette: { ink: BASE, accents: [MARK.cyan, MARK.copper, MARK.pale] },
  },
  {
    id: 'camel-symbolic-airlock',
    group: 'interfaces',
    title: 'CaMeL Symbolic',
    titleEm: 'Airlock',
    category: 'AI SAFETY',
    what: 'A stop-and-ask step for AI agents',
    tagline:
      'When a request to an AI agent could mean more than one thing, it stops and asks. No tool runs until a person picks what they meant.',
    role: 'Concept · Design direction · Built with Gemini and Claude',
    pipeline: ['TypeScript', 'Model Context Protocol', 'Node.js', 'React'],
    status: { label: 'Open-source prototype', accent: 'coral' },
    year: '2026',
    brief: {
      problem:
        'Ordinary words are overloaded. “Clean the staging folder” can mean archive, deduplicate or delete, and an AI agent picks a likely meaning the person never pictured. Most agent security guards against outside attackers. This asks what happens when the request is honest but unclear.',
      pipeline:
        'Two layers sit between a plain-language request and a tool call. A vague request stops and offers clear choices, and nothing runs until a person picks one. That choice is signed, so text an AI reads along the way can suggest an action but can’t authorize one. It borrows the idea of trusted control flow from CaMeL (Google DeepMind and ETH Zurich) as a much simpler sketch, and isn’t affiliated with its authors.',
      milestone: 'Design prototype, open source under MIT, with tests over a real MCP connection. Not security-audited yet.',
    },
    stills: [
      {
        src: '/projects/camel-symbolic-airlock/logo.jpg',
        caption: 'The airlock mark',
        alt: 'The CaMeL Symbolic Airlock logo: an amber camel standing in front of a round steel vault door with a locking wheel at its center, on a dark grid.',
      },
    ],
    links: [{ href: 'https://github.com/bonnieDev/camel-symbolic-airlock', label: 'See the code on GitHub' }],
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.cyan, MARK.pale] },
  },
  {
    id: 'flyli',
    group: 'themes',
    title: 'Flyli',
    category: 'WEBSITE THEME',
    what: 'A website theme that runs on light',
    tagline:
      'Dark steel, hard light and square corners. It’s the theme this whole site is built on, and the first one I’m getting ready to license.',
    role: 'Concept · Art direction · Design system · Front-end · Built with Gemini and Claude Code',
    pipeline: ['CSS tokens', 'React', 'WebGL light', 'WCAG 2.2 AA'],
    status: { label: 'Running this site', accent: 'cyan', live: true },
    year: '2026',
    brief: {
      problem:
        'Most website themes are a layout with a color picker. Change the color and it’s still the same site. I wanted a theme where the light does the work, so changing one thing changes how the whole place feels.',
      pipeline:
        'Every part reads from one short set of names: ground, light, edge, ink. Swap those and the page has a new light source, from amber to full daylight. The rules never move: square corners, one-pixel lines, spacing in steps of four, and one color that means “this is live.” The demo is ordinary HTML and CSS, so the headline and its shadows are real text. It works by touch or keyboard, and all four lights were checked against WCAG 2.2 AA.',
      milestone:
        'Running on rmk.systems now. Next I’m packaging it so other people can build on it. If you want it for your site, message me.',
    },
    editions: {
      heading: 'Numbered, like prints',
      intro:
        'This is how I plan to sell themes. You’ll always know how many other sites can look like yours, and when an edition is gone, it’s gone.',
      runs: [
        { name: 'One of one', what: 'A world made for one company and never sold again.', price: 'From around $5,000' },
        { name: 'Edition of 10', what: 'A small run, for a brand that wants something rare.', price: 'Around $1,500 each' },
        { name: 'Edition of 50', what: 'The open door. Forty-nine other sites, and that’s all.', price: 'Around $500 each' },
      ],
      note: 'Each one comes with a numbered certificate. Nothing is on sale yet, and the prices are a first sketch.',
      maker: true,
    },
    cover: '/projects/flyli/cover.jpg',
    demoEmbed: '/demos/flyli.html',
    links: [{ href: 'https://www.linkedin.com/in/rmksystems', label: 'Message me about licensing' }],
    logoPalette: { ink: BASE, accents: [MARK.cyan, MARK.copper, MARK.pale] },
  },
  {
    id: 'velvet-risograph',
    group: 'themes',
    title: 'Velvet Risograph',
    category: 'PRINT & SCREEN THEME',
    what: 'A print and screen theme where black ink holds neon together',
    tagline:
      'Loud cyan, magenta and yellow plates, locked in by velvety black and a coarse grain. Made for posters, zines and screens.',
    role: 'Concept · Art direction · Design system · Print design · Demo built with Claude Code',
    pipeline: ['CSS tokens', 'Flat plates + halftone', 'Grain overlay', 'Print CSS', 'WCAG 2.2 AA'],
    status: { label: 'Live demo', accent: 'magenta', live: true },
    year: '2026',
    brief: {
      problem:
        'Most high-key neon palettes fail on screen because the colors vibrate against each other and lose legibility. I wanted one that holds up on screen and on paper, and translates physical risograph and zine print mechanics into reusable tokens.',
      pipeline:
        'Anchor black (#0B0A0D) is a structural keyplate. Thick black outlines and solid anchor blocks act like lead came in stained glass, locking in figure-ground separation so cyan (#18D2F5), magenta (#F25CA2) and yellow (#F7E34C) stay sharp and readable. Text on a neon plate is always anchor black, every pairing passes WCAG AA contrast (cyan 10.89:1, magenta 6.42:1, yellow 15.09:1), and two neon plates never touch without black between them. Instead of smooth digital gradients: flat fills, halftone texture, an optional 1.5 px registration offset, and a monochrome grain pass dialed back over black so the ink reads dense and velvety rather than dusty gray. Type is Space Mono with tabular numerals.',
      milestone:
        'The demo is the theme at work on paper: a poster and a zine spread that print on a home printer, with the registration, grain and poster plate to play with. Nothing is on sale yet. If you want it for your brand, message me.',
    },
    editions: {
      heading: 'Numbered, like prints',
      intro:
        'Like Flyli, it will sell in numbered editions. You’ll always know how many other brands can look like yours, and when an edition is gone, it’s gone.',
      runs: [
        { name: 'One of one', what: 'A look made for one company and never sold again.', price: 'From around $5,000' },
        { name: 'Edition of 10', what: 'A small run, for a brand that wants something rare.', price: 'Around $1,500 each' },
        { name: 'Edition of 50', what: 'The open door. Forty-nine other brands, and that’s all.', price: 'Around $500 each' },
      ],
      note: 'Each one comes with a numbered certificate. Nothing is on sale yet, and the prices are a first sketch. © 2026 Bonnie Remeika. All rights reserved. No training.',
    },
    cover: '/projects/velvet-risograph/cover.jpg',
    demoEmbed: '/demos/velvet-risograph.html',
    links: [{ href: 'https://www.linkedin.com/in/rmksystems', label: 'Message me about licensing' }],
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.cyan, MARK.pale] },
  },
  {
    id: 'kinedic-bloom',
    group: 'access',
    title: 'Kinedic',
    titleEm: 'Bloom',
    category: 'INTERACTION SYSTEM',
    what: 'An interface that adapts to you',
    tagline:
      'An interface that adapts to the person using it, reading friction as it happens instead of asking people to declare their limitations up front.',
    role: 'Interaction design · Systems',
    pipeline: ['Behavioral signals', 'Friction model', 'Adaptive layout', 'Tab-ready check', 'Friction report', 'Open source · GPLv3'],
    status: { label: 'v0.7 · open source', accent: 'magenta', live: true },
    year: '2026',
    brief: {
      problem:
        'Interfaces decide what you can do before they know anything about you. The page loads assuming you can see it, read it, aim a pointer and fill in a form, and the accessibility settings that might help sit behind those same abilities. Asking people to declare their limitations once, up front, also misses that need changes by the hour.',
      pipeline:
        'An adaptive layer notices when someone is struggling with the page and responds in real time: it enlarges controls, widens spacing and simplifies complex questions. No declaration, no mode switch. If friction keeps climbing, the design hands off to a voice mode, so the person can finish the task by talking instead of fighting the screen.',
      milestone:
        'v0.7 is open source and runs on desktop, phone and tablet in the live demo: larger targets, text that gets bigger on its own when someone seems to be hunting for a way to enlarge it, keyboard mode with spoken-ready descriptions, a tab-ready check that fixes what it safely can, autofill and readable phone numbers, a friction report of what people wanted and what they hit instead, an easy form, a request for a call or a doctor’s help that goes with the form (only if the person chooses), and a break you can pause and come back to. Voice and database hooks are marked for developers to plug in.',
    },
    demoEmbed: '/demos/kinedic-bloom.html',
    logoPalette: { ink: BASE, accents: [MARK.blue, MARK.cyan, MARK.copper] },
  },
  {
    id: 'bounce-cal',
    group: 'access',
    title: 'Bounce',
    titleEm: 'Cal',
    category: 'PRIVACY BY DESIGN',
    what: 'A planner for people who hate calendars',
    tagline:
      'Feed it all the things you need to do, and it breaks them into little bits you can do whenever you feel like it through the day.',
    role: 'Product design · Front-end',
    pipeline: ['Next.js static export', 'Plan stored on the device', 'Opt-in Google Calendar & Drive', 'Opt-in Claude, own key'],
    status: { label: 'Private · in daily use', accent: 'cyan', live: true },
    year: '2026',
    brief: {
      problem:
        'Calendars assume you’ll follow a schedule. Plenty of people can at work, and it falls apart for the rest of life. Built ADHD-first: start from the hardest case and build for the people the default forgets.',
      pipeline:
        'Everything goes into one text box and comes back as small bits, with no time estimates and no guilt words. The plan lives on the device: no server, no analytics. Anything that leaves the device is opt-in and labeled.',
      milestone: 'Private. In daily use while the kinks get worked out.',
    },
    stills: [
      {
        src: '/projects/bounce-cal/bounce-cal-dig-in.jpg',
        caption: 'Dig in · sample plan',
        alt: 'Bounce Cal in Dig in mode, filled with a sample plan: a red track for getting the garden ready, with blue bubbles for small side tasks like feeding a bread starter, two quieter tracks for baking bread and clearing out the garage, and a card below that says Do this: Order seeds, with Done and Later buttons. The top bar reads saved on this device.',
      },
      {
        src: '/projects/bounce-cal/bounce-cal-bounce.jpg',
        caption: 'Bounce around · sample plan',
        alt: 'Bounce Cal in Bounce around mode with the same sample plan: blue bubbles float around the tracks, each a small task such as Clean the bread tins or Fill one donation box, under the line Tap a bubble. Stay as long as it flows.',
      },
    ],
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.cyan, MARK.pale] },
  },
  {
    id: 'kinedic-tripwire',
    group: 'access',
    title: 'Kinedic',
    titleEm: 'Tripwire',
    category: 'SECURITY RESEARCH',
    what: 'A bot check that never locks anyone out on its own',
    tagline:
      'A research prototype for catching replayed cursor recordings, designed so the people most likely to be wrongly flagged never are.',
    role: 'Concept · Design · Build · Testing',
    pipeline: ['Next.js', 'TypeScript', 'Plain CSS'],
    status: { label: 'Private prototype', accent: 'magenta' },
    year: '2026',
    brief: {
      problem:
        'Bot checks that read mouse movement can be beaten by replaying a real person’s recorded movement. And some disabled people might not pass a movement check at all.',
      pipeline:
        'So Tripwire is never the only gate. An unsure answer always hands off to another check, and keyboard and touch users are never judged. Raw cursor paths never leave the browser. It builds on established, patented work in behavioral biometrics. What’s mine is the build, the testing, and the safeguards.',
      milestone: 'Private prototype. Case study and demo on request.',
    },
    stills: [
      {
        src: '/projects/kinedic-tripwire/heist.jpg',
        caption: 'Illustration · Mind the lasers',
        alt: 'An illustration, not a screenshot: a dark museum gallery at night. A large cut diamond sits in a glass case on a marble pedestal under one spotlight, and dozens of red laser beams crisscross the room around it, reflected in the polished floor.',
      },
    ],
    links: [{ href: 'https://www.linkedin.com/in/rmksystems', label: 'Ask for the case study and demo on LinkedIn' }],
    logoPalette: { ink: BASE, accents: [MARK.pale, MARK.copper, MARK.cyan] },
  },
  {
    id: 'tech-literacy-translated',
    group: 'access',
    title: 'Tech Literacy,',
    titleEm: 'Translated',
    category: 'PLAIN LANGUAGE',
    what: 'A plain-language book about everyday tech',
    tagline: 'How to understand AI, the cloud and everyday tools, using the skills you already have.',
    role: 'Author · with AI co-writers ChatGPT, Claude and Gemini',
    pipeline: ['Amazon KDP'],
    status: { label: 'Published · Vol. 01', accent: 'yellow', live: true },
    year: '2026',
    brief: {
      problem:
        'Jargon keeps people away from tools that could make their lives better. Volume one gets everyone past it first, starting from skills they already have.',
      pipeline:
        'Written by Bonnie Remeika with AI co-writers (ChatGPT, Claude, Gemini), named on the cover. Next is Tech Rosetta, a publishing site where one English source feeds every language edition, and machine-drafted translations wait for a human speaker’s approval.',
      milestone: 'Volume one is on Amazon. The Tech Rosetta site is in progress.',
    },
    links: [{ href: 'https://www.amazon.com/dp/B0HPSQW11Z', label: 'Get it on Amazon' }],
    stills: [
      {
        src: '/projects/tech-literacy-translated/cover.jpg',
        caption: 'Front cover · Vol. 01',
        alt: 'The front cover of Tech Literacy, Translated: The Map of Everyday Tech, by Bonnie Remeika with AI co-writers ChatGPT, Claude and Gemini. An illustrated workbench with a wrench and a multimeter turns, from left to right, into glowing circuit boards and server racks.',
      },
    ],
    logoPalette: { ink: BASE, accents: [MARK.cyan, MARK.copper, MARK.pale] },
  },
  {
    id: 'digital-decoder',
    group: 'access',
    title: 'The Digital',
    titleEm: 'Decoder',
    category: 'EXPLAINER DESIGN',
    what: 'A tech explainer you can play with',
    tagline:
      'Tech literacy in plain English, set as a newspaper you can play with. Issue No. 1 makes quantum computing’s threat to encryption land without a technical background.',
    role: 'Writing · Editorial design · Front-end',
    pipeline: ['Plain-language script', 'Editorial layout', 'Interactive cipher', 'Classical vs. quantum race'],
    status: { label: 'Issue No. 1', accent: 'yellow' },
    year: '2026',
    brief: {
      problem:
        'Quantum computing’s threat to encryption is usually explained in jargon, which loses exactly the people who most need to understand it. The piece had to make the idea land for a reader with no technical background, without scaring them.',
      pipeline:
        'It starts from something familiar, a Cracker Jack decoder ring, and builds from there. Two interactions carry the argument: drag the ring to encode and decode a message with a real Caesar cipher, then drag a slider to watch the gap between a classical and a quantum computer grow with key length. One self-contained page, set as a vintage broadsheet.',
      milestone:
        'Issue No. 1, “The Digital Decoder Ring,” is complete. More tech-literacy issues to follow.',
    },
    demoEmbed: '/demos/digital-decoder-ring.html',
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.pale, MARK.blue] },
  },
  {
    id: 'skull-and-beau',
    group: 'creative',
    title: 'Skull',
    titleEm: '& Beau',
    category: 'ORIGINAL IP',
    what: 'Cartoon characters for grown-ups',
    tagline:
      'Hello Kitty for grown-ups. Two skeletons in love, a sentient travel cup and a Rorschach self-help guru, all living in Purgatory. Skull also thinks she’s a pop star.',
    role: 'Worldbuilding · Characters · Music · Creative direction · Built with Claude Code',
    pipeline: ['Pixel-vector characters', 'WebGL stage (R3F)', 'Beat-synced stage', 'Multi-brand Shopify'],
    status: { label: 'Live on otherly.shop', accent: 'magenta', live: true },
    year: '2026',
    brief: {
      problem:
        'Two years of characters, lore, a book and songs lived in documents. The world needed somewhere people could walk into and buy from, without the characters drifting off-model or the jokes leaking into the commerce.',
      pipeline:
        'The original Illustrator art is the rig, and the character rules are enforced in code: only the eyes and tooth holes animate, bones never gesture, Stanielle never speaks. They host their own shopping network, SNBN. SNBN Presents: Skull stages two of her songs, “McBling” and the Halloween “How We Boo It”: the visitor picks one, cues are timed from an analysis of each track, and her mouth follows the vocals alone, split from the horns with a stem separator. It all lives inside Otherly, a multi-brand Shopify theme I directed and built with Claude Code from my briefs.',
      milestone:
        'Live: the store, the SNBN studio and Skull’s stage with two songs. Next: “Bow Shaker”, more call-ins, and pixel puppets cut from the Illustrator layers.',
    },
    demoEmbed: '/demos/skull-live.html',
    links: [
      { href: 'https://otherly.shop/pages/snbn', label: 'Watch SNBN on otherly.shop' },
      { href: 'https://otherly.shop/pages/dead-cute-wiki', label: 'Read the lore: the Dead Cute wiki' },
    ],
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.blue, MARK.cyan] },
  },
  {
    id: 'kitty-n-pip',
    group: 'creative',
    title: 'Kitty',
    titleEm: '& Pip',
    category: 'ORIGINAL IP',
    what: 'A silent, all-ages video series',
    tagline:
      'A silent, all-ages series about two tiny friends who find the forgotten objects of the human world — one adorable misunderstanding at a time.',
    role: 'Art direction · Character design · Generative video · Brand',
    pipeline: ['Character sheets + turnarounds', 'Series bible', 'Shot-by-shot storyboard', 'Generative video', 'Edit + grade'],
    status: { label: 'In production', accent: 'coral' },
    year: '2026',
    brief: {
      problem:
        'Episodic character animation normally needs a crew per minute of screen time. The series had to hold a consistent cast across many shorts without one — silent comedy leaves nowhere for continuity errors to hide.',
      pipeline:
        'Every episode runs the same loop. Kitty and Pip find something nobody uses anymore, the kind of thing kids still spot in thrift stores or on TV and wonder about. They mess with it, they think they’re in trouble, and Grandma Cabbit comes in, fixes it, and everything is OK. Locked character sheets and turnarounds drive the generative video passes, which are cut and graded to a house look. The bible fixes silhouette, palette and prop language up front so every downstream shot inherits the same rules.',
      milestone:
        'Episode 01, “The Resonant Bell,” is about a rotary telephone. It’s storyboarded in eight shots, each with its framing, action and sound, and early motion tests are under way. Cast and visual language locked.',
    },
    stills: [
      {
        src: '/projects/kitty-n-pip/storyboard.jpg',
        caption: 'Storyboard · Ep. 01, The Resonant Bell',
        alt: 'The production storyboard for Kitty & Pip Episode 01, The Resonant Bell: eight amber-lit frames in a 1970s living room with shag carpet and a black rotary telephone, each titled, from Shot 01, The Approach, to Shot 08, The Resonant Bell.',
      },
      {
        src: '/projects/kitty-n-pip/turnarounds.jpg',
        caption: 'Turnarounds',
        alt: 'Character turnarounds on a dark sheet. Top: Kitty, a fluffy tabby kitten in a striped rainbow tutu and neck scarf, from the front, three-quarter, side and back. Bottom: Pip, a white lop-eared bunny in a raglan tee with a bunny print and rolled grey jeans, from the same four angles.',
      },
      {
        src: '/projects/kitty-n-pip/viewmaster.jpg',
        caption: 'Another find · the View-Master',
        alt: 'Kitty and Pip sit on amber shag carpet in the sunlit 1970s living room, staring wide-eyed at a red View-Master toy viewer on the floor between them, with the rotary phone, a crocheted afghan couch and baskets of yarn around them.',
      },
      {
        src: '/projects/kitty-n-pip/portrait.jpg',
        caption: 'Key art',
        alt: 'Kitty and Pip sit side by side on blue velvet, looking up, with large soft-focus portraits of their faces glowing in the dark blue background.',
      },
      {
        src: 'https://customer-b3v92lqv0bluwpls.cloudflarestream.com/440039f37b9e59937dde130236738710/thumbnails/thumbnail.jpg?time=1s&height=200',
        video: 'https://customer-b3v92lqv0bluwpls.cloudflarestream.com/440039f37b9e59937dde130236738710/iframe?autoplay=true&muted=true&loop=true&controls=false&preload=auto&letterboxColor=transparent&poster=https%3A%2F%2Fcustomer-b3v92lqv0bluwpls.cloudflarestream.com%2F440039f37b9e59937dde130236738710%2Fthumbnails%2Fthumbnail.jpg%3Ftime%3D1s%26height%3D600',
        caption: 'Motion test · The Approach',
        alt: 'motion test of Shot 01: Kitty and Pip crawl across amber shag carpet toward a black rotary telephone in a sunlit 1970s living room',
      },
      {
        src: '/projects/kitty-n-pip/moodboard.jpg',
        caption: 'Initial moodboard',
        alt: 'The initial Kitty & Pip moodboard: a collage of early kitten and bunny looks in dresses, tutus and hoodies, some beside rotary telephones, with Kitty & Pip in script across the middle.',
      },
      {
        src: '/projects/kitty-n-pip/paw-logo.jpg',
        caption: 'Logo · Kitty’s paw on the glass',
        alt: 'The Kitty n Pip logo: Kitty has breathed on a window and pressed her paw into the fog to show Pip is her best friend. The black paw print has P, I, P on three toe pads, with streaks wiped across the glass, over the script wordmark Kitty n Pip and a small heart.',
      },
    ],
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.cyan, MARK.pale] },
  },
  {
    id: 'cher-bomba',
    group: 'creative',
    title: 'Cher',
    titleEm: 'Bomba',
    category: 'MOTION',
    what: 'An animated short with an original song',
    tagline:
      'A cherry, a bomb, and one very big lift. A short for Bunny Anarchy: funny, cute, and a little unruly, set to an original song by Moia.',
    role: 'Motion design · Edit',
    pipeline: ['Generated footage', 'After Effects', 'Original score · Moia'],
    status: { label: 'Released', accent: 'coral' },
    year: '2026',
    brief: {
      problem:
        'Bunny Anarchy runs on attitude, and attitude does not survive being explained. The piece had to land the brand’s voice in motion, with no copy to lean on.',
      pipeline:
        'Generated clips cut, composited and timed in After Effects, set to an original song composed by Moia.',
      milestone:
        'Released on LinkedIn.',
    },
    videoEmbed:
      'https://customer-b3v92lqv0bluwpls.cloudflarestream.com/f3991de4540fffbfd31b4914480526b7/iframe?autoplay=true&muted=true&loop=true&controls=false&preload=auto&letterboxColor=transparent',
    videoSound: true,
    videoPoster: '/bombaStill.jpg',
    videoCredit: 'Music · Moia',
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.cyan, MARK.pale] },
  },
  {
    id: 'bunny-anarchy',
    group: 'creative',
    title: 'Bunny',
    titleEm: 'Anarchy',
    category: 'ORIGINAL IP',
    what: 'A fashion and art brand',
    tagline:
      'Fashion, art and controlled chaos built around one idea: empowerment does not have a dress code.',
    role: 'Brand · Character design · Front-end',
    pipeline: ['Shopify storefront', 'Character IP', 'React Three Fiber arcade', 'SVG + DOM motion'],
    status: { label: 'Shop live on otherly.shop', accent: 'coral', live: true },
    year: '2026',
    brief: {
      problem:
        'A merch storefront is usually a grid of products. The brand needed the site itself to carry the attitude, with characters that react to the visitor, without burying the shop or slowing the page.',
      pipeline:
        'A single static page with Shopify buy buttons. The Bunny Anarcade, a catch-the-drop game in React Three Fiber, loads only when someone presses play and hands the page back to the shop on exit. Reggie, the origami unicorn, runs on his own state machine and only hears named game events, so his art can be replaced without touching gameplay. The fur on the headline is an SVG filter over live text.',
      milestone:
        'bunnyanarchy.co is live with the Anarcade and Reggie, and the shop is also part of Otherly, my multi-brand store. Final character drawings are in progress.',
    },
    demoEmbed: '/demos/bunny-anarcade.html',
    stills: [
      {
        src: '/projects/bunny-anarchy/game.jpg',
        caption: 'Bunny Anarcade',
        alt: 'The Bunny Anarcade game: a pink voxel rabbit on a platform as a cap falls toward it, with Reggie in his pen in the corner laughing in a HA HA HA speech bubble.',
      },
      {
        src: '/projects/bunny-anarchy/hero.jpg',
        caption: 'Hero · Reggie’s headspin',
        alt: 'The Bunny Anarchy homepage hero: the word BUNNY in soft white fur above ANARCHY in hot pink, hand-lettered stickers scattered around it, and Reggie the origami unicorn upside down on his horn on the WOT sticker.',
      },
    ],
    links: [
      { href: 'https://bunnyanarchy.co/', label: 'Play the Anarcade on bunnyanarchy.co' },
      { href: 'https://otherly.shop/collections/bunny-anarchy', label: 'Shop Bunny Anarchy on otherly.shop' },
    ],
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.cyan, MARK.pale] },
  },
  {
    id: 'kinedic-drop',
    group: 'creative',
    title: 'Kinedic',
    titleEm: 'Drop',
    category: 'BRAND MOTION',
    what: 'A logo animation, built in code',
    tagline:
      'A mark that arrives instead of appearing: one drop falls, the page ripples, and the logo rises out of the impact. Vectors and code, no video.',
    role: 'Brand · Motion · Front-end',
    pipeline: ['Vector mark', 'CSS keyframes', 'SVG displacement ripple', 'Next.js'],
    status: { label: 'Live', accent: 'cyan', live: true },
    year: '2026',
    brief: {
      problem:
        'A logo that fades in says nothing about the brand. Kinedic is about potential energy becoming kinetic, so the mark had to arrive that way: held, released, and felt across the whole page.',
      pipeline:
        'One four-second timeline in CSS. The drop shifts from copper to blue as it falls, a flash and two rings fire on impact, and the mark, wordmark and tagline rise in sequence. The ripple is an SVG displacement filter over the live page, grown frame by frame from a map drawn once to a canvas, then removed once the wave has passed. Visitors who prefer reduced motion get the finished mark.',
      milestone:
        'Complete. Plays when opened; the replay control runs it again.',
    },
    demoEmbed: '/demos/kinedic-drop/index.html',
    logoPalette: { ink: BASE, accents: [MARK.copper, MARK.blue, MARK.cyan] },
  },
  {
    id: 'color-dance',
    group: 'creative',
    title: 'Color',
    titleEm: 'Dance',
    category: 'PLAY',
    what: 'A color picker that gets up and dances',
    tagline:
      'The darkest corner of a color picker pools into ink, stands up and dances. Give her a song and she finds its beat; the page takes on whatever color you pick.',
    role: 'Interaction · Motion · Front-end',
    pipeline: ['Color picker', 'Beat finder', 'Choreography on the beat', 'WebGL ink'],
    status: { label: 'Playable', accent: 'magenta', live: true },
    year: '2026',
    brief: {
      problem:
        'A color picker is the most familiar dialog there is. This one asks what happens when the color you are picking gets up and moves.',
      pipeline:
        'A song you drop in is read in the browser to find its tempo and beats, and the routine is timed to them: quiet passages pull her moves in, loud ones open them up. Her clothes are the color you pick, the picker ring and the blue slider get shoved around as she dances, and the Palette bar turns every color around the wheel.',
      milestone:
        'Playable. She starts with “Git, Git, Giddyup”, a cowboy coding song with my lyrics, and splashes into a puddle on each bass drop. Use your own song to see her dance to anything.',
    },
    demoEmbed: '/demos/color-dance.html',
    logoPalette: { ink: BASE, accents: [MARK.cyan, MARK.copper, MARK.blue] },
  },
  {
    id: 'listening-room',
    group: 'creative',
    title: 'Listening',
    titleEm: 'Room',
    category: 'SCORE SYSTEM',
    what: 'A map with its own score',
    tagline:
      'An original score for a map, where nobody picks the track \u2014 the year you are looking at and the place you are looking at pick it for you.',
    role: 'Composition \u00b7 Systems \u00b7 Front-end',
    pipeline: ['Score manifest', 'Time \u00d7 place resolver', 'Two-deck crossfade', 'Live audition room'],
    status: { label: 'Playable', accent: 'magenta', live: true },
    year: '2026',
    brief: {
      problem:
        'A soundtrack keyed to time alone cannot answer a map. At 800 CE the Rhine, Baghdad and the Orkhon are all true at once, and a timeline has no way to say which one is on screen \u2014 so the score either picks one civilisation and is wrong about the others, or plays nothing.',
      pipeline:
        'Every track declares a year window and, where it belongs to a people rather than a period, a home ground. Time decides what is possible; place decides which of the possible, and a track playing outside the ground it names is penalised rather than merely unrewarded. One track claims no moment at all and plays when nothing specific does. The player runs two decks so the handover is a crossfade rather than a cut.',
      milestone:
        'Eight tracks resolving by time and place, running inside the source application; the audition room publishes the manifest so the selection logic is legible without it.',
    },
    demoEmbed: '/demos/listening-room.html',
    logoPalette: { ink: BASE, accents: [MARK.cyan, MARK.blue, MARK.copper] },
  },
  {
    id: 'frostbyte',
    group: 'creative',
    title: 'Frost',
    titleEm: 'Byte',
    category: 'EDUCATION · NARRATIVE',
    what: 'An educational character and story world',
    tagline:
      'A programmer torn out of time and reborn as Frostbyte, a being of cold logic haunted by feelings she can’t name. With the Tablet of Light she reads history like a database, and every day she and her viewers, the Sparks, solve a mystery together.',
    role: 'Worldbuilding · Learning design · Research method',
    pipeline: ['Tablet of Light (daily mysteries)', 'Teaching loop: Freeze → Reveal → Connect', 'FrostByte Codex', 'AI video'],
    status: { label: 'In development', accent: 'yellow' },
    year: '2026',
    brief: {
      problem:
        'Most tech education either bores people or scares them. Explaining the wires, satellites and systems that run everyday life tends to leave people more anxious about technology, not more capable with it.',
      pipeline:
        'Frostbyte teaches in four beats: Freeze the moment so the noise drops away, Reveal the hidden layers (fiber under the street, satellites overhead), Connect them to the viewer’s own life, and close with Gratitude, never fear. The Tablet of Light app turns it into a daily mystery the Sparks solve with her. Underneath is the FrostByte Codex: in 2025 I became the first to use AI to systematically cross-check the Hermetic Principles, principle by principle, against neuroscience, quantum physics, fractal geometry, thermodynamics, chaos theory, biology and the major world faiths, diffing each tradition like two versions of code.',
      milestone:
        'Character, world, teaching loop and the Codex are established; the Tablet of Light app and the first teaching scenes are in development.',
    },
    links: [
      { href: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7365617344020189186/', label: 'The FrostByte Codex, timestamped on LinkedIn (2025)' },
    ],
    videoEmbed:
      'https://customer-b3v92lqv0bluwpls.cloudflarestream.com/28c267ddd2cafd0073aa94aca59c2592/iframe?autoplay=true&muted=true&loop=true&controls=false&preload=auto&letterboxColor=transparent&poster=https%3A%2F%2Fcustomer-b3v92lqv0bluwpls.cloudflarestream.com%2F28c267ddd2cafd0073aa94aca59c2592%2Fthumbnails%2Fthumbnail.jpg%3Ftime%3D1s%26height%3D600',
    logoPalette: { ink: BASE, accents: [MARK.pale, MARK.cyan, MARK.blue] },
  }
]

/** Quiet default while nothing is hovered — carbon with a single warm tick */
export const defaultLogoPalette: LogoPalette = {
  ink: BASE,
  accents: [MARK.cyan, MARK.blue, MARK.copper],
}
