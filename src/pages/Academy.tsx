import { Win } from '../components/ui'
import { ACADEMY_TAGLINE, ACADEMY_DESC, FLAGSHIP, TRACKS, FOUNDER, WAITLIST_URL } from '../data/academy'
import { KIDS_DESC, KIDS_INTERESTS, KIDS_METHOD, KIDS_LEVELS, KIDS_HOW, KIDS_WAITLIST_URL, type KidsStep } from '../data/kids'

const Tick = (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="mt-1 shrink-0">
    <path d="M2 7l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const whoChip: Record<KidsStep['who'], string> = {
  'Teacher': 'bg-sky',
  'AI': 'bg-pink',
  'Teacher + AI': 'bg-mint',
}

// The "Make It Happen [Academy]" / "Make It Happen [Kids]" section banner.
// The word sits in the same sun "pop" sticker as the logo's "pop".
function SectionHeading({ word, label }: { word: string; label?: string }) {
  return (
    <h2 className="flex flex-wrap items-center gap-x-3 gap-y-2 text-title">
      Make It Happen <span className="pop-sticker">{word}</span>
      {label && <span className="pop-sticker text-caption">{label}</span>}
    </h2>
  )
}

export default function Academy() {
  return (
    <div className="grid gap-8">
      <header className="grid gap-3">
        <p className="font-pixel text-caption uppercase text-muted">Make It Happen</p>
        <h1 className="text-title">Academy &amp; Kids</h1>
        <p className="max-w-[60ch] text-lead text-muted">
          Two programs, one brand. The Academy teaches designers and creators to use AI on real work.
          The Kids program teaches English through what each child already loves.
        </p>
      </header>

      {/* ---------- Academy ---------- */}
      <section className="grid gap-6">
        <SectionHeading word="Academy" />
        <p className="font-display text-title-sm font-extrabold">{ACADEMY_TAGLINE}</p>
        <p className="max-w-[60ch] text-lead text-muted">{ACADEMY_DESC}</p>

        <Win title="Flagship · live cohort" bodyClass="grid gap-5 p-4 sm:p-6">
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip bg-mint">{FLAGSHIP.area}</span>
              <span className="chip">{FLAGSHIP.status === 'live' ? 'Open' : 'Soon'}</span>
              <span className="chip">{FLAGSHIP.price}</span>
            </div>
            <h3 className="text-title-sm">{FLAGSHIP.title}</h3>
            <p className="text-lead">{FLAGSHIP.tagline}</p>
            <p className="text-body-sm text-muted">{FLAGSHIP.format}</p>
          </div>

          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
            {FLAGSHIP.workflows.map((w) => (
              <li key={w.title} className="flex items-start gap-2 text-ink">
                {Tick}
                <span className="text-body">
                  <span className="font-bold">{w.title}</span>
                  <span className="text-muted"> — {w.what}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            {WAITLIST_URL ? (
              <a className="btn btn-sun" href={WAITLIST_URL}>Join the waitlist</a>
            ) : (
              <span className="btn btn-sun opacity-70" aria-disabled="true">Waitlist opens soon</span>
            )}
            <span className="text-caption text-muted">Founding cohort · 8–15 seats</span>
          </div>
        </Win>

        <section className="grid gap-3">
          <h3 className="text-title-sm">Tracks</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {TRACKS.map((t) => (
              <div key={t.area} className="win grid content-start gap-2 p-4">
                <div className="flex items-center gap-2">
                  <span className="font-bold">{t.area}</span>
                  <span className={'chip ' + (t.status === 'live' ? 'bg-mint' : '')}>{t.status === 'live' ? 'Open' : 'Soon'}</span>
                </div>
                <p className="text-body-sm text-muted">{t.blurb}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="note">
          <p className="font-bold">Built by a practitioner</p>
          <p className="text-body text-muted">{FOUNDER.line}</p>
        </section>
      </section>

      {/* ---------- Kids ---------- */}
      <section className="grid gap-6">
        <SectionHeading word="Kids" label="English" />
        <p className="max-w-[60ch] text-lead text-muted">{KIDS_DESC}</p>

        <div className="flex flex-wrap gap-2">
          {KIDS_INTERESTS.map((i) => (
            <span key={i} className="chip">{i}</span>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {KIDS_METHOD.map((s) => (
            <div key={s.n} className="win grid content-start gap-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-extrabold text-lead">{s.n}. {s.move}</span>
                <span className={'chip ' + whoChip[s.who]}>{s.who}</span>
              </div>
              <p className="text-body-sm text-muted">{s.what}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {KIDS_LEVELS.map((l) => (
            <div key={l.name} className="win grid content-start gap-2 p-4">
              <span className="font-pixel text-caption uppercase text-muted">{l.band}</span>
              <span className="font-bold">{l.name}</span>
              <p className="text-body-sm text-muted">{l.what}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {KIDS_HOW.map((h) => (
            <div key={h.title} className="win grid content-start gap-2 p-4">
              <span className="font-bold">{h.title}</span>
              <p className="text-body-sm text-muted">{h.what}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {KIDS_WAITLIST_URL ? (
            <a className="btn btn-sun" href={KIDS_WAITLIST_URL}>Join the kids waitlist</a>
          ) : (
            <span className="btn btn-sun opacity-70" aria-disabled="true">Kids waitlist opens soon</span>
          )}
          <span className="text-caption text-muted">Supervised small groups · parental consent for everything</span>
        </div>
      </section>
    </div>
  )
}
