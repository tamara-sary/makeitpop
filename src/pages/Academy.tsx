import { Win } from '../components/ui'
import { ACADEMY_DESC, FLAGSHIP, TRACKS, FOUNDER, WAITLIST_URL } from '../data/academy'

const Tick = (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="mt-1 shrink-0">
    <path d="M2 7l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const BurstLines = (
  <svg viewBox="0 0 40 40" aria-hidden="true" className="pop-burst">
    <path d="M8 30 L2 38 M20 22 L20 4 M28 26 L38 16 M30 34 L40 34" stroke="#161616" strokeWidth="4" strokeLinecap="round" fill="none" />
  </svg>
)

// Accent colors per step — matches the workflow PDF palette.
const STEP_ACCENTS = ['bg-pop-mint', 'bg-sky', 'bg-pop-blue', 'bg-pop-pink', 'bg-pop-sun']

// The €49 is the loudest thing on the page — a price tag, not body text.
function PriceTag() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="pop-anim relative inline-grid place-items-center" role="img" aria-label={`${FLAGSHIP.price} founding price`}>
        <span className="pop-sticker font-display text-display font-extrabold leading-none">
          {FLAGSHIP.price}
        </span>
        {BurstLines}
      </span>
      <div className="grid gap-0.5">
        <span className="text-lead font-bold text-cream line-through">{FLAGSHIP.priceAfter} after</span>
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
        <a className="cta-scribble cta-wiggle btn btn-sun" href={WAITLIST_URL} data-sound="cta">
          Get on the waitlist <span className="arrow">→</span>
          <svg viewBox="0 0 120 60" aria-hidden="true">
            <path d="M6 52 C 40 6, 80 6, 114 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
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
      <div className="grid gap-2">
        <span className="font-pixel text-caption uppercase text-muted">Founding cohort</span>
        <span className="text-title font-display font-extrabold">{FLAGSHIP.price}</span>
        <p className="text-body text-muted">Then {FLAGSHIP.priceAfter}. {FLAGSHIP.priceLine}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip bg-pop-mint text-ink">8–15 seats</span>
        <span className="chip">One week apart</span>
      </div>
      {WAITLIST_URL ? (
        <a className="cta-scribble cta-wiggle btn btn-sun" href={WAITLIST_URL} data-sound="cta">
          Get on the waitlist <span className="arrow">→</span>
          <svg viewBox="0 0 120 60" aria-hidden="true">
            <path d="M6 52 C 40 6, 80 6, 114 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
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

        {/* Tilted flagship preview: shows the product, carries the area + status chips */}
        <div className="relative" role="img" aria-label="A preview of the AI for Designers flagship course">
          <div className="win absolute inset-x-4 -bottom-3 top-6 rotate-1 bg-sticky-mint" aria-hidden="true" />
          <div className="win absolute inset-x-2 -bottom-1.5 top-3 -rotate-1 bg-sticky-sky" aria-hidden="true" />
          <div className="win relative tool-float">
            <div className="tbar"><span className="title">Flagship · mini-course</span></div>
            <div className="grid gap-4 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip bg-pop-mint text-ink">{FLAGSHIP.area}</span>
                <span className="chip">{FLAGSHIP.status === 'live' ? 'Open' : 'Soon'}</span>
              </div>
              <h2 className="text-title-sm">{FLAGSHIP.title}</h2>
              <p className="text-body text-muted">{FLAGSHIP.tagline}</p>
              <ul className="m-0 grid list-none gap-2 p-0">
                {FLAGSHIP.steps.slice(0, 4).map((s) => (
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

      {/* Body — left reads the arc, right converts */}
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-10">
          <Win title="How the mini-course works" bodyClass="grid gap-5 p-4 sm:p-6" className="tab-in">
            <p className="text-lead">{FLAGSHIP.tagline}</p>
            <p className="text-body text-muted">{FLAGSHIP.format}</p>
            <ol className="m-0 grid list-none gap-3 p-0">
              {FLAGSHIP.steps.map((s, i) => (
                <li key={s.title} className="flex items-start gap-3">
                  <span className={`chip ${STEP_ACCENTS[i % STEP_ACCENTS.length]} font-pixel text-caption text-ink shrink-0`}>{i + 1}</span>
                  <span className="text-body">
                    <span className="font-bold">{s.title}.</span>
                    <span className="text-muted"> {s.what}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Win>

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
