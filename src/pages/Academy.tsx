import { Win } from '../components/ui'
import { ACADEMY_TAGLINE, ACADEMY_DESC, FLAGSHIP, TRACKS, FOUNDER, WAITLIST_URL } from '../data/academy'

const Tick = (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="mt-1 shrink-0">
    <path d="M2 7l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Academy() {
  return (
    <div className="grid gap-8">
      <header className="grid gap-3">
        <p className="font-pixel text-caption uppercase text-muted">Make It Happen</p>
        <h1 className="text-title">{ACADEMY_TAGLINE}</h1>
        <p className="max-w-[60ch] text-lead text-muted">{ACADEMY_DESC}</p>
      </header>

      <Win title="Flagship · live cohort" bodyClass="grid gap-5 p-4 sm:p-6">
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-mint">{FLAGSHIP.area}</span>
            <span className="chip">{FLAGSHIP.status === 'live' ? 'Open' : 'Soon'}</span>
            <span className="chip">{FLAGSHIP.price}</span>
          </div>
          <h2 className="text-title-sm">{FLAGSHIP.title}</h2>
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
        <h2 className="text-title-sm">Tracks</h2>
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
    </div>
  )
}
