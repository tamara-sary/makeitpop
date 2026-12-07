import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import {
  MIH_FEATURES,
  MIH_METHOD,
  MIH_INTERESTS,
  MIH_LEVELS,
  MIH_OUTCOME,
  MIH_ACADEMY,
  MOCK_LESSON,
} from '../data/mih'

/* ------------------------------------------------------------------ */
/* Brand mascot + feature icons — inline SVG, coloured only via tokens */
/* ------------------------------------------------------------------ */

function DinoMascot({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 320" className={className} role="img" aria-label="A friendly dinosaur mascot">
      {/* tail */}
      <path d="M58 214 C 28 222 14 186 32 160 C 48 138 66 148 66 178 Z" fill="var(--color-mint)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
      {/* body */}
      <ellipse cx="180" cy="200" rx="112" ry="86" fill="var(--color-mint)" stroke="var(--color-ink)" strokeWidth="3" />
      {/* belly */}
      <ellipse cx="180" cy="218" rx="72" ry="52" fill="var(--color-cream)" stroke="var(--color-ink)" strokeWidth="2.5" />
      {/* legs */}
      <path d="M122 272 q -10 30 4 34 q 16 4 18 -26" fill="var(--color-mint)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M230 272 q -10 30 4 34 q 16 4 18 -26" fill="var(--color-mint)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
      {/* head */}
      <path d="M226 150 C 268 140 292 120 288 86 C 285 62 258 54 236 64 C 224 70 220 82 216 106 C 212 128 216 142 226 150 Z" fill="var(--color-mint)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
      {/* eye */}
      <ellipse cx="258" cy="90" rx="12" ry="14" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="2" />
      <circle cx="260" cy="93" r="6" fill="var(--color-ink)" />
      <circle cx="263" cy="90" r="2" fill="var(--color-paper)" />
      {/* smile */}
      <path d="M240 116 Q 253 130 268 118" fill="none" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinecap="round" />
      {/* cheek blush */}
      <ellipse cx="238" cy="112" rx="6" ry="4" fill="var(--color-pink)" opacity="0.6" />
      {/* spots */}
      <circle cx="140" cy="182" r="9" fill="var(--color-pink)" stroke="var(--color-ink)" strokeWidth="2" />
      <circle cx="172" cy="156" r="7" fill="var(--color-sun)" stroke="var(--color-ink)" strokeWidth="2" />
      <circle cx="206" cy="186" r="8" fill="var(--color-pink)" stroke="var(--color-ink)" strokeWidth="2" />
      {/* sparkles */}
      <path d="M302 56 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z" fill="var(--color-sun)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M40 84 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="var(--color-sky)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

const FEATURE_ICONS: Record<string, React.ReactNode> = {
  star: (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d="M12 2l2.6 6.2L21 9l-5 4.4L17.4 20 12 16.4 6.6 20 8 13.4 3 9l6.4-.8Z" fill="var(--color-sun)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="var(--color-sky)" stroke="var(--color-ink)" strokeWidth="1.5" />
      <path d="M12 7v5l3.5 2" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  layers: (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d="M12 3l9 5-9 5-9-5Z" fill="var(--color-pink)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M3 12l9 5 9-5M3 16l9 5 9-5" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  chart: (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <rect x="4" y="12" width="4" height="8" fill="var(--color-mint)" stroke="var(--color-ink)" strokeWidth="1.5" />
      <rect x="10" y="8" width="4" height="12" fill="var(--color-mint)" stroke="var(--color-ink)" strokeWidth="1.5" />
      <rect x="16" y="4" width="4" height="16" fill="var(--color-sun)" stroke="var(--color-ink)" strokeWidth="1.5" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6Z" fill="var(--color-cream)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
}

const FEATURE_ICON_KEYS = ['star', 'clock', 'layers', 'chart', 'shield'] as const
const FEATURE_CARD_COLORS = ['bg-sun', 'bg-sky', 'bg-pink', 'bg-mint', 'bg-cream']
const MOVE_COLORS = ['bg-sun', 'bg-sky', 'bg-pink', 'bg-mint']
const BAND_COLORS = ['bg-paper', 'bg-sun', 'bg-sky']

export default function KidsLanding() {
  const nav = useNavigate()
  const { sendMagicLink } = useAuth()
  const [email, setEmail] = useState('')
  const [interest, setInterest] = useState('')
  const [sent, setSent] = useState(false)

  async function onEarlyAccess(e: React.FormEvent) {
    e.preventDefault()
    try {
      await sendMagicLink(email)
    } catch {
      // demo mode
    }
    setSent(true)
  }

  return (
    <div className="w-full overflow-x-clip">
      <style>{`
        @keyframes mih-fade-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        .mih-enter { animation: mih-fade-up .6s ease-out both; }
        .mih-enter-2 { animation: mih-fade-up .6s .12s ease-out both; }
        .mih-enter-3 { animation: mih-fade-up .6s .24s ease-out both; }
        .mih-card { transition: transform .18s ease, box-shadow .18s ease; }
        .mih-card:hover { transform: translateY(-3px) rotate(-0.5deg); }
        @media (prefers-reduced-motion: reduce) {
          .mih-enter, .mih-enter-2, .mih-enter-3 { animation: none; }
          .mih-card { transition: none; }
          .mih-card:hover { transform: none; }
        }
      `}</style>

      {/* ================= HERO ================= */}
      <section className="relative border-b-2 border-ink bg-sun">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{ backgroundImage: 'radial-gradient(var(--color-ink) 1.5px, transparent 1.5px)', backgroundSize: '16px 16px' }}
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="grid gap-6">
            <p className="mih-enter font-pixel text-caption uppercase text-ink">
              Make It Happen <span className="pop-sticker">Kids</span> <span className="pop-sticker bg-paper">English</span>
            </p>
            <h1 className="mih-enter-2 text-[clamp(42px,6.5vw,72px)] leading-[0.98] text-ink">
              English, built around{' '}
              <span className="relative inline-block">
                your child&rsquo;s world.
                <svg viewBox="0 0 200 12" className="absolute -bottom-1 left-0 w-full" aria-hidden="true" preserveAspectRatio="none">
                  <path d="M2 8 Q 60 1 120 6 T 198 4" fill="none" stroke="var(--color-pink)" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mih-enter-3 max-w-[52ch] text-lead text-ink">
              No two kids learn the same. We turn what your child already loves &mdash; dinosaurs, football, drawing &mdash; into
              20-minute English lessons that feel like play, not school.
            </p>
            <div className="mih-enter-3 flex flex-wrap items-center gap-3">
              <button className="btn" onClick={() => nav('/kids/beta')}>
                Get early access <span className="arrow" aria-hidden="true">&rarr;</span>
              </button>
              <a className="btn btn-ghost" href="#method">
                See the method
              </a>
            </div>
            <p className="mih-enter-3 text-caption text-ink">Free 20-minute lesson &middot; early access &middot; no payment</p>
          </div>

          <div className="mih-enter-2 relative mx-auto w-full max-w-[380px]">
            <div className="win rotate-1 bg-paper p-3 shadow-pop-lg">
              <DinoMascot className="w-full" />
            </div>
            <div className="absolute -left-4 top-6 -rotate-6">
              <span className="chip bg-pink shadow-pop-sm">dinosaurs</span>
            </div>
            <div className="absolute -right-3 bottom-10 rotate-3">
              <span className="chip bg-mint shadow-pop-sm">football</span>
            </div>
            <div className="absolute -left-2 bottom-2 rotate-2">
              <span className="chip bg-sky shadow-pop-sm">drawing</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= INTEREST STRIP ================= */}
      <div className="border-b-2 border-ink bg-pink">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-6 gap-y-1 px-4 py-3 text-caption uppercase tracking-wide text-ink">
          {MIH_INTERESTS.map((i) => (
            <span key={i}>{i}</span>
          ))}
        </div>
      </div>

      {/* ================= FEATURES ================= */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14">
        <div className="grid gap-2">
          <p className="font-pixel text-caption uppercase text-muted">What your child gets</p>
          <h2 className="text-[clamp(28px,4vw,40px)] leading-tight text-ink">Every lesson starts from what they love.</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MIH_FEATURES.map((f, i) => (
            <div key={f.title} className={'mih-card win grid content-start gap-3 p-5 ' + FEATURE_CARD_COLORS[i % FEATURE_CARD_COLORS.length]}>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center border-2 border-ink bg-paper">
                  {FEATURE_ICONS[FEATURE_ICON_KEYS[i] ?? 'star']}
                </span>
                <span className="font-pixel text-micro text-muted">0{i + 1}</span>
              </div>
              <span className="font-bold leading-tight text-ink">{f.title}</span>
              <p className="text-body-sm text-muted">{f.what}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= METHOD ================= */}
      <section id="method" className="border-y-2 border-ink bg-cream">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14">
          <div className="grid gap-2">
            <p className="font-pixel text-caption uppercase text-muted">The method</p>
            <h2 className="text-[clamp(28px,4vw,40px)] leading-tight text-ink">20 minutes, 4 moves.</h2>
            <p className="max-w-[60ch] text-lead text-muted">
              Five minutes each. The same structure every lesson &mdash; only the difficulty changes with age.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MIH_METHOD.map((m, i) => (
              <div key={m.n} className={'mih-card win grid content-start gap-3 p-5 ' + MOVE_COLORS[i % MOVE_COLORS.length]}>
                <div className="flex items-center justify-between">
                  <span className="font-display text-[32px] font-extrabold leading-none text-ink">{m.n}</span>
                  <span className="chip bg-paper">{m.time}</span>
                </div>
                <span className="font-bold text-ink">{m.move}</span>
                <p className="text-body-sm text-muted">{m.what}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= DEMO (a real lesson) ================= */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14">
        <div className="grid gap-2">
          <p className="font-pixel text-caption uppercase text-muted">A real lesson</p>
          <h2 className="text-[clamp(28px,4vw,40px)] leading-tight text-ink">The Dino Egg Hunt.</h2>
          <p className="max-w-[60ch] text-lead text-muted">
            Tell us &ldquo;7, loves dinosaurs&rdquo; and the whole 20 minutes becomes an adventure. Here&rsquo;s how it unfolds.
          </p>
        </div>
        <div className="win grid gap-0 overflow-hidden bg-paper">
          {MOCK_LESSON.moves.map((m, i) => (
            <div key={m.name} className={'grid gap-3 border-b-2 border-ink p-5 last:border-b-0 sm:grid-cols-[170px_1fr] ' + (i % 2 ? '' : 'bg-cream')}>
              <div className="flex items-center gap-3">
                <span className="font-display text-title-sm font-extrabold text-ink">{i + 1}.</span>
                <div>
                  <p className="font-bold text-ink">{m.name}</p>
                  <p className="text-caption text-muted">{m.minutes} min</p>
                </div>
              </div>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {m.items.map((it) => (
                  <li key={it} className="chip bg-paper">
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ================= AGE BANDS + OUTCOME ================= */}
      <section className="border-y-2 border-ink bg-pink">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14">
          <div className="grid gap-2">
            <p className="font-pixel text-caption uppercase text-ink">Same method, harder as they grow</p>
            <h2 className="text-[clamp(28px,4vw,40px)] leading-tight text-ink">Three levels, one promise.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {MIH_LEVELS.map((l, i) => (
              <div key={l.band} className={'mih-card win grid content-start gap-2 p-5 ' + BAND_COLORS[i]}>
                <span className="font-pixel text-caption uppercase text-muted">{l.band} yrs</span>
                <span className="font-display text-title-sm font-extrabold text-ink">{l.words} / lesson</span>
                <p className="text-body-sm text-muted">{l.goal}</p>
              </div>
            ))}
          </div>
          <div className="note bg-sun">
            <p className="font-display text-title-sm font-extrabold text-ink">{MIH_OUTCOME}</p>
          </div>
        </div>
      </section>

      {/* ================= TRUST ================= */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14">
        <h2 className="text-[clamp(28px,4vw,40px)] leading-tight text-ink">Built on a method, not a chatbot.</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="win grid content-start gap-2 bg-cream p-5">
            <span className="font-bold text-ink">The parent is in charge</span>
            <p className="text-body-sm text-muted">
              You run the 20 minutes. The AI only prepares the material to your child&rsquo;s age and interests.
            </p>
          </div>
          <div className="win grid content-start gap-2 bg-cream p-5">
            <span className="font-bold text-ink">Minimal data, by design</span>
            <p className="text-body-sm text-muted">
              No child name, photo or voice needed. Your child never chats with an AI &mdash; the lesson is for you to run.
            </p>
          </div>
        </div>
      </section>

      {/* ================= EARLY ACCESS ================= */}
      <section className="border-t-2 border-ink bg-sun">
        <div className="mx-auto grid max-w-3xl gap-6 px-4 py-14 text-center">
          <h2 className="text-[clamp(30px,5vw,48px)] leading-tight text-ink">Get early access.</h2>
          <p className="mx-auto max-w-[48ch] text-lead text-ink">One free 20-minute lesson, personalised to your child. Then tell us what to fix.</p>
          {sent ? (
            <p className="note mx-auto bg-mint text-left">
              <span className="font-bold">Check your inbox.</span> We emailed you a one-click link. (Demo mode marks you in &mdash; real
              magic-link once the keys are set.)
            </p>
          ) : (
            <form className="mx-auto grid w-full max-w-xl gap-4 sm:grid-cols-[1fr_1fr_auto]" onSubmit={onEarlyAccess}>
              <input className="field bg-paper" type="email" required placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
              <input className="field bg-paper" placeholder="Age + what they love (7, dinosaurs)" value={interest} onChange={(e) => setInterest(e.target.value)} aria-label="Child's age and interest" />
              <button className="btn" type="submit">
                Send my link
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ================= ACADEMY (AI courses, coming soon) ================= */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14">
        <div className="grid gap-3">
          <p className="font-pixel text-caption uppercase text-muted">{MIH_ACADEMY.eyebrow}</p>
          <h2 className="text-title text-ink">
            {MIH_ACADEMY.title} <span className="pop-sticker">{MIH_ACADEMY.status}</span>
          </h2>
          <p className="font-display text-title-sm font-extrabold text-ink">{MIH_ACADEMY.tagline}</p>
          <p className="max-w-[60ch] text-lead text-muted">{MIH_ACADEMY.desc}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="btn btn-ghost opacity-70" aria-disabled="true">
            {MIH_ACADEMY.cta}
          </span>
          <span className="text-caption text-muted">Founding cohort opens after the kids beta</span>
        </div>
      </section>
    </div>
  )
}
