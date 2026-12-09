import { ACADEMY_DESC, FLAGSHIP, TRACKS, FOUNDER, WAITLIST_URL } from '../data/academy'

const Tick = (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="mt-1 shrink-0">
    <path d="M2 7l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// The €49 is the loudest thing on the page — a clean, stable price tag, not body text.
// Straight, no tilt or burst: a price has to be readable at a glance.
function PriceTag() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <span
        className="inline-flex items-center border-2 border-ink bg-sun px-4 py-2 font-display text-display font-extrabold leading-none shadow-pop-md"
        role="img"
        aria-label={`${FLAGSHIP.price} founding price`}
      >
        {FLAGSHIP.price}
      </span>
      <div className="grid gap-1">
        <span className="text-lead font-bold text-cream">
          <span className="line-through decoration-2">{FLAGSHIP.priceAfter}</span> after
        </span>
        <span className="text-body-sm text-cream">{FLAGSHIP.priceLine}</span>
      </div>
      <span className="chip bg-pop-pink font-pixel text-caption text-ink">FOUNDING</span>
    </div>
  )
}

// The hero CTA — same waitlist button, now in the hero too.
function HeroCTA() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {WAITLIST_URL ? (
        <a className="cta-wiggle btn btn-sun" href={WAITLIST_URL} data-sound="cta">
          Get on the waitlist <span className="arrow">→</span>
        </a>
      ) : (
        <span className="btn btn-sun opacity-70" aria-disabled="true">Waitlist opens soon</span>
      )}
      <span className="text-caption text-cream">First-come, first-served. 8–15 seats.</span>
    </div>
  )
}

// The sticky join card — the button never scrolls out of view.
function JoinCard() {
  return (
    <div className="win sticky top-24 grid gap-4 p-5">
      <div className="grid gap-3">
        <span className="font-pixel text-caption uppercase text-muted">Founding cohort</span>
        <div className="flex items-baseline gap-3">
          <span className="inline-flex items-center border-2 border-ink bg-sun px-3 py-1.5 font-display text-title font-extrabold leading-none shadow-pop-sm">
            {FLAGSHIP.price}
          </span>
          <span className="text-body font-bold text-muted">
            <span className="line-through decoration-2">{FLAGSHIP.priceAfter}</span> after
          </span>
        </div>
        <p className="text-body text-muted">{FLAGSHIP.priceLine}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip bg-pop-mint text-ink">8–15 seats</span>
        <span className="chip">One week apart</span>
      </div>
      {WAITLIST_URL ? (
        <a className="cta-wiggle btn btn-sun" href={WAITLIST_URL} data-sound="cta">
          Get on the waitlist <span className="arrow">→</span>
        </a>
      ) : (
        <span className="btn btn-sun opacity-70" aria-disabled="true">Waitlist opens soon</span>
      )}
      <p className="text-caption text-muted">First-come, first-served. No spam.</p>
    </div>
  )
}

export default function Academy() {
  return (
    <div className="grid gap-12">
      {/* Hero — ink canvas matching the workflow PDF: pixel label, sticker headline, accent price */}
      <section className="bg-ink text-paper grid gap-10 p-7 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="grid gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="chip bg-pop-pink font-pixel text-caption text-ink">Academy</span>
            <span className="font-sans font-extrabold tracking-[0.14em] text-paper">MAKE IT HAPPEN</span>
          </div>
          <h1 className="text-display leading-[0.95]">
            Learn AI. <span className="pop-sticker inline-block">Ship</span> real work.
          </h1>
          <p className="max-w-[46ch] text-lead text-cream">{ACADEMY_DESC}</p>
          <PriceTag />
          <HeroCTA />
        </div>

        {/* Flagship preview: the whole course arc — title, format, and the 5 steps to a shipped result */}
        <div role="img" aria-label="A preview of the AI for Designers flagship course">
          <div className="win tool-float">
            <div className="tbar"><span className="title">Flagship · mini-course</span></div>
            <div className="grid gap-4 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip bg-pop-mint text-ink">{FLAGSHIP.area}</span>
                <span className="chip">{FLAGSHIP.status === 'live' ? 'Open' : 'Soon'}</span>
              </div>
              <h2 className="text-title-sm">{FLAGSHIP.title}</h2>
              <p className="text-body text-muted">{FLAGSHIP.tagline}</p>
              <p className="text-body-sm text-muted">{FLAGSHIP.format}</p>
              <ul className="m-0 grid list-none gap-2 p-0">
                {FLAGSHIP.steps.map((s) => (
                  <li key={s.title} className="flex items-start gap-2 text-body">
                    {Tick}
                    <span><span className="font-bold">{s.title}</span><span className="text-muted"> — {s.what}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Body — left explains the tracks + who's behind it, right converts */}
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-10">
          <section className="grid gap-3 tab-in">
            <p className="font-pixel text-caption uppercase text-muted">Tracks</p>
            <h2 className="text-title-sm">Where you'll go after</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {TRACKS.map((t) => (
                <div key={t.area} className="win grid content-start gap-2 p-4">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{t.area}</span>
                    <span className={'chip text-ink ' + (t.status === 'live' ? 'bg-pop-mint' : '')}>{t.status === 'live' ? 'Open' : 'Soon'}</span>
                  </div>
                  <p className="text-body-sm text-muted">{t.blurb}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="note tab-in">
            <p className="font-bold">Built by a practitioner</p>
            <p className="text-body text-muted">{FOUNDER.line}</p>
          </section>
        </div>

        <JoinCard />
      </div>
    </div>
  )
}
