// Make It Happen Academy — the paid course layer on top of Make It Pop.
// Content follows 00-strategy/strategy.md. Flagship = AI for Designers (beachhead).

export const ACADEMY_TAGLINE = 'Learn AI. Ship real work.'

export const ACADEMY_DESC =
  "You're not behind on AI. You just haven't shipped with it yet."

export const WAITLIST_URL = 'https://tally.so/r/db6DDV'

export type Workflow = { title: string; what: string }

export const FLAGSHIP = {
  slug: 'ai-for-designers',
  title: 'AI for Designers',
  tagline: 'A working session, not a course. You bring one real project and leave with a working AI workflow built on it.',
  area: 'AI for Creativity',
  status: 'live' as const,
  price: '€49',
  priceAfter: '€149',
  priceLine: 'Less than a month of your design-tool subscription.',
  format: 'Two live sessions · one week apart · built on your own project. No toy demos, no theory dumps.',
  workflows: [
    { title: 'LLM → Figma', what: 'ChatGPT for ideation — concept, flow, copy — then into Figma.' },
    { title: 'Claude → Figma', what: 'Claude connected to Figma via MCP — no copy-paste.' },
    { title: 'Figma → Claude Code', what: 'Ship a working prototype straight from your screens.' },
    { title: 'AI moodboards in HTML', what: 'Generate a moodboard as a live page, not a static image.' },
    { title: 'FigJam + AI', what: 'Brainstorm, wireframe and plan with AI assistance.' },
  ] as Workflow[],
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
