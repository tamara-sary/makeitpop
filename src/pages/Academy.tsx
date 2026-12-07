import { FLAGSHIP, TRACKS, FOUNDER, WAITLIST_URL } from '../data/academy'

const WHY_POINTS = [
  { k: 'I\u2019m a designer, not a career teacher', v: 'I learned AI by shipping two live products and an AI-tutor for a client \u2014 not by taking courses.' },
  { k: 'Most AI courses are theory dumps', v: 'They teach you prompts. This is a working session: you bring one real project and ship a workflow on it.' },
  { k: 'The market pays for top-level work', v: 'Getting there alone is hard. A live cohort gets you reps, feedback, and a thing you can show.' },
]

const SESSION_FLOW = [
  { n: '1', title: 'Session 1 · Think with AI', sub: 'Wireframe + 3–5 directions', what: 'FigJam + AI to plan, then ChatGPT/Claude to ideate. You leave with a wireframe and 3–5 directions on your own brief.' },
  { n: '2', title: 'The week between', sub: 'You ship it', what: 'An AI moodboard in HTML (day 3) and your Claude + Figma setup (day 5). About 30–60 minutes of building a day.' },
  { n: '3', title: 'Session 2 · Build with AI', sub: 'Live prototype + Ship Day', what: 'Claude → Figma via MCP, then Figma → Claude Code. You ship a live HTML prototype — a URL you can send a client.' },
]

const TRACK_COLORS = ['bg-mint', 'bg-sky', 'bg-pink', 'bg-cream']

export default function Academy() {
  const waitlistHref = WAITLIST_URL || '#waitlist'

  return (
    <div className="w-full overflow-x-clip">
      <style>{`
        @keyframes ac-fade-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        .ac-enter { animation: ac-fade-up .6s ease-out both; }
        .ac-enter-2 { animation: ac-fade-up .6s .12s ease-out both; }
        .ac-enter-3 { animation: ac-fade-up .6s .24s ease-out both; }
        .ac-card { transition: transform .18s ease, box-shadow .18s ease; }
        .ac-card:hover { transform: translateY(-3px); }
        @media (prefers-reduced-motion: reduce) {
          .ac-enter, .ac-enter-2, .ac-enter-3 { animation: none; }
          .ac-card { transition: none; }
          .ac-card:hover { transform: none; }
        }
      `}</style>

      {/* ================= HERO ================= */}
      <section className="relative border-b-2 border-ink bg-sun">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.13]"
          style={{ backgroundImage: 'radial-gradient(var(--color-ink) 1.5px, transparent 1.5px)', backgroundSize: '16px 16px' }}
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:py-20">
          <p className="ac-enter font-pixel text-caption uppercase text-ink">
            Make It Happen <span className="pop-sticker">Academy</span>
          </p>
          <h1 className="ac-enter-2 text-[clamp(44px,7vw,80px)] leading-[0.96] text-ink">Learn AI. Ship real work.</h1>
          <p className="ac-enter-3 max-w-[56ch] text-lead text-ink">
            You&rsquo;re not behind on AI. You just haven&rsquo;t shipped with it yet. One real project, one live cohort, one working
            AI workflow you can show.
          </p>

          {/* the three things she asked to be unmistakable */}
          <div className="ac-enter-3 grid gap-3 sm:grid-cols-3">
            <div className="win bg-paper p-4">
              <span className="font-pixel text-caption uppercase text-muted">Price</span>
              <div className="flex items-center gap-2">
                <span className="pop-sticker font-display text-title-sm font-extrabold">€49</span>
                <span className="text-body-sm font-medium text-muted line-through">€149</span>
              </div>
              <p className="text-body-sm text-muted">founding · less than a month of your design-tool subscription</p>
            </div>
            <div className="win bg-paper p-4">
              <span className="font-pixel text-caption uppercase text-muted">Seats</span>
              <p className="font-display text-title-sm font-extrabold text-ink">8–15</p>
              <p className="text-body-sm text-muted">We cap it at 15 seats so everyone actually ships</p>
            </div>
            <div className="win bg-paper p-4">
              <span className="font-pixel text-caption uppercase text-muted">Format</span>
              <p className="font-display text-title-sm font-extrabold text-ink">2 live sessions</p>
              <p className="text-body-sm text-muted">One week apart · built on your own project · online</p>
            </div>
          </div>

          <div className="ac-enter-3 flex flex-wrap items-center gap-3">
            <a className="btn" href={waitlistHref}>
              Get on the waitlist <span aria-hidden="true">&rarr;</span>
            </a>
            <span className="text-caption text-ink">First-come, first-served · no spam</span>
          </div>
        </div>
      </section>

      {/* ================= WHY ================= */}
      <section className="border-b-2 border-ink bg-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="grid gap-3">
            <p className="font-pixel text-caption uppercase text-muted">Why I&rsquo;m doing this</p>
            <h2 className="text-[clamp(28px,4vw,40px)] leading-tight text-ink">
              I was a designer job-hunting, and the AI courses I found taught prompts, not shipping.
            </h2>
          </div>
          <div className="grid gap-3">
            {WHY_POINTS.map((p) => (
              <div key={p.k} className="win grid gap-1 bg-cream p-4">
                <span className="font-bold text-ink">{p.k}</span>
                <p className="text-body-sm text-muted">{p.v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FLAGSHIP ================= */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14">
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-mint">{FLAGSHIP.area}</span>
            <span className="chip bg-pink">Flagship · open</span>
          </div>
          <h2 className="text-[clamp(30px,5vw,48px)] leading-tight text-ink">{FLAGSHIP.title}</h2>
          <p className="font-display text-title-sm font-extrabold text-ink">{FLAGSHIP.tagline}</p>
        </div>

        <div className="grid gap-2">
          <p className="font-pixel text-caption uppercase text-muted">What you&rsquo;ll ship</p>
          <p className="max-w-[56ch] text-body text-muted">{FLAGSHIP.format}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {FLAGSHIP.workflows.map((w, i) => (
            <div key={w.title} className="ac-card win grid content-start gap-2 bg-paper p-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center border-2 border-ink bg-sun font-pixel text-micro text-ink">
                  {i + 1}
                </span>
                <span className="font-bold text-ink">{w.title}</span>
              </div>
              <p className="text-body-sm text-muted">{w.what}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= SESSION FLOW ================= */}
      <section className="border-y-2 border-ink bg-cream">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14">
          <div className="grid gap-2">
            <p className="font-pixel text-caption uppercase text-muted">How the cohort works</p>
            <h2 className="text-[clamp(28px,4vw,40px)] leading-tight text-ink">A working session, not a course.</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {SESSION_FLOW.map((s) => (
              <div key={s.n} className="ac-card win grid content-start gap-3 p-5 bg-paper">
                <div className="flex items-center gap-3">
                  <span className="font-display text-[32px] font-extrabold leading-none text-ink">{s.n}</span>
                  <div>
                    <p className="font-bold text-ink">{s.title}</p>
                    <p className="text-caption text-muted">{s.sub}</p>
                  </div>
                </div>
                <p className="text-body-sm text-muted">{s.what}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= PRICE + SEATS (repeated, unmistakable) ================= */}
      <section id="waitlist" className="mx-auto grid max-w-6xl gap-8 px-4 py-14">
        <div className="grid gap-2">
          <p className="font-pixel text-caption uppercase text-muted">Founding cohort</p>
          <h2 className="text-[clamp(28px,4vw,40px)] leading-tight text-ink">€49 to ship your first AI workflow.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="win grid content-start gap-3 bg-sun p-5">
            <span className="font-pixel text-caption uppercase text-ink">The price</span>
            <p className="font-display text-[40px] font-extrabold leading-none text-ink">
              €49 <span className="font-sans text-body text-ink">founding</span>
            </p>
            <p className="text-body-sm text-ink">€149 after the founding cohort. Less than a month of your design-tool subscription.</p>
          </div>
          <div className="win grid content-start gap-3 bg-pink p-5">
            <span className="font-pixel text-caption uppercase text-ink">The seats</span>
            <p className="font-display text-[40px] font-extrabold leading-none text-ink">8–15</p>
            <p className="text-body-sm text-ink">Founding cohort, first-come first-served. Two live sessions, one week apart, online.</p>
          </div>
        </div>
        <p className="max-w-[64ch] text-body-sm text-muted">
          Full refund before Session 2. You&rsquo;ll need a Claude Pro subscription (~$20/mo) and a free Figma account &mdash; everything
          else we use is free.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <a className="btn" href={waitlistHref}>
            Get on the waitlist <span aria-hidden="true">&rarr;</span>
          </a>
          <span className="text-caption text-muted">No spam · you&rsquo;ll hear when the cohort opens</span>
        </div>
      </section>

      {/* ================= TRACKS ================= */}
      <section className="border-y-2 border-ink bg-paper">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14">
          <div className="grid gap-2">
            <p className="font-pixel text-caption uppercase text-muted">Where you go next</p>
            <h2 className="text-[clamp(28px,4vw,40px)] leading-tight text-ink">Tracks.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TRACKS.map((t, i) => (
              <div key={t.area} className={'win grid content-start gap-2 p-4 ' + TRACK_COLORS[i % TRACK_COLORS.length]}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-ink">{t.area}</span>
                  <span className={'chip ' + (t.status === 'live' ? 'bg-paper' : '')}>{t.status === 'live' ? 'Open' : 'Soon'}</span>
                </div>
                <p className="text-body-sm text-muted">{t.blurb}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FOUNDER ================= */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14">
        <div className="note bg-cream">
          <p className="font-bold text-ink">Built by a practitioner</p>
          <p className="text-body text-muted">{FOUNDER.line}</p>
        </div>
        <p className="text-caption text-muted">
          Make It Happen <span className="pop-sticker">Kids</span> — English for kids 6–11, built around what they love — lives on the{' '}
          <a className="font-bold text-ink underline decoration-2 underline-offset-4" href="/">
            home page
          </a>
          .
        </p>
      </section>

      {/* ================= STICKY CTA ================= */}
      <div className="sticky bottom-0 z-10 border-t-2 border-ink bg-sun px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-display font-extrabold text-ink">€49 founding</span>
            <span className="text-body-sm text-muted">· 8–15 seats · 2 live sessions · full refund before Session 2</span>
          </div>
          <a className="btn" href={waitlistHref}>
            Get on the waitlist <span aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </div>
    </div>
  )
}
