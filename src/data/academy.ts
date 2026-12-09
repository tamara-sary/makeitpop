// Make It Happen Academy — the paid course layer on top of Make It Pop.
// Flagship = AI for Designers: a compact mini-course. You ship one real thing.

export const ACADEMY_TAGLINE = 'Learn AI. Ship real work.'

export const ACADEMY_DESC =
  "You're not behind on AI. You just haven't shipped with it yet."

export const WAITLIST_URL = 'https://tally.so/r/db6DDV'

export type Step = { title: string; what: string }

export const FLAGSHIP = {
  slug: 'ai-for-designers',
  title: 'AI for Designers',
  tagline: 'A compact mini-course. You bring one idea and ship it for real — a portfolio site, a new product, or one more piece for your portfolio. Your choice.',
  area: 'AI for Creativity',
  status: 'live' as const,
  price: '€49',
  priceAfter: '€149',
  priceLine: 'Less than a month of your design-tool subscription.',
  format: 'Two live sessions, one week apart. In between you build, with my help — no toy demos, no theory dumps.',
  // The course arc — a real deliverable at every stage, not a tool list.
  steps: [
    { title: 'Pick your project', what: 'A portfolio site, a new product, or another piece for your portfolio — you decide what you ship.' },
    { title: 'Session 1 — plan and wireframe', what: 'Turn the idea into a one-page plan, map the user flow, and prototype the wireframe as a live page.' },
    { title: 'The guided build', what: 'You build between sessions. I stay with you — review your work, unblock you, keep you moving.' },
    { title: 'Session 2 — ship it', what: 'Turn the confirmed wireframe into a working interactive flow, live at a link you can share.' },
    { title: 'Leave with proof', what: 'One real, shipped thing. Not a certificate — a working result with your name on it.' },
  ] as Step[],
}

export const TRACKS = [
  { area: 'AI for Creativity', blurb: 'Designers, artists, makers. Taste + shipped portfolio.', status: 'live' as const },
  { area: 'AI for Business', blurb: 'Marketing, ops, client work. Systems, not hacks.', status: 'soon' as const },
  { area: 'AI for Education', blurb: 'Teachers and schools. Live PD + classroom workflows.', status: 'soon' as const },
  { area: 'AI for Everyday Life', blurb: 'Free guides to start — no course needed yet.', status: 'soon' as const },
]

export const FOUNDER = {
  line: 'Built by a designer who ships: two live websites and an AI-tutor product for a client — not theory.',
}
