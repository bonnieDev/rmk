/** What I do, as a method: About, plain.ts and llms.txt share these; Cirkitree carries the same lines */
export const HOW_I_WORK = [
  'Take an ill-defined problem and model it into entities, attributes, evidence and confidence until it’s buildable.',
  'Specify architecture with boundaries that are enforced, not hoped for.',
  'Write build specs a person or an agent can build from: hard invariants, staged build order, acceptance tests before implementation.',
  'Design interaction around uncertainty, so what a system can and can’t know becomes a usable control.',
  'Decide what a system should refuse to conclude, and build the mechanism that makes refusal structural.',
  'Separate what’s original and claimable from prior art.',
]

/** The honest middle: what I can do, then where it stops (same three places, and Cirkitree) */
export const HONEST_MIDDLE_INTRO = 'Each of these is what I can do, then where it stops.'
export const HONEST_MIDDLE = [
  {
    area: 'Probabilistic modeling',
    can: 'Specify an update rule, choose a scoring approach, and tell when the output looks wrong.',
    stops: 'Deriving a novel estimator, or defending the choice to a statistician.',
  },
  {
    area: 'Machine learning',
    can: 'Completed coursework. I can read and reason about a tabular pipeline: imputation, nearest-neighbor methods, basic evaluation.',
    stops: 'I haven’t trained and shipped a model on a real project, and I wouldn’t own model selection or evaluation yet.',
  },
  {
    area: 'Implementation',
    can: 'Direct an agent to build to spec, and verify it against tests I wrote.',
    stops: 'Hand-writing a complex engine at speed without an agent.',
  },
  {
    area: 'Front-end engineering',
    can: 'Build and ship working interfaces.',
    stops: 'On a large codebase, I’m best as the designer who builds beside engineers, not in place of them.',
  },
  {
    area: 'Scale and performance',
    can: 'Reason about where a design would strain.',
    stops: 'No production experience operating this class of system at volume.',
  },
]
