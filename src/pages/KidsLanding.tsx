import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import {
  MIH_KIDS,
  MIH_FEATURES,
  MIH_METHOD,
  MIH_INTERESTS,
  MIH_LEVELS,
  MIH_OUTCOME,
  MIH_ACADEMY,
} from '../data/mih'

function Sticker({ children }: { children: React.ReactNode }) {
  return <span className="pop-sticker">{children}</span>
}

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
      // Demo mode: Supabase not configured yet — still let the founder click through.
    }
    setSent(true)
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-20 px-4 py-10 sm:py-16">
      {/* ---------- HERO ---------- */}
      <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-6">
          <p className="font-pixel text-caption uppercase text-muted">
            {MIH_KIDS.eyebrow} <Sticker>{MIH_KIDS.label}</Sticker>
          </p>
          <h1 className="text-[clamp(40px,6vw,64px)] leading-[1.04]">{MIH_KIDS.hero}</h1>
          <p className="max-w-[54ch] text-lead text-muted">{MIH_KIDS.sub}</p>
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn btn-sun" onClick={() => nav('/kids')}>
              {MIH_KIDS.cta} <span className="arrow">&#8594;</span>
            </button>
            <a className="btn btn-ghost" href="#method">
              {MIH_KIDS.ctaSecondary}
            </a>
          </div>
          <p className="text-caption text-muted">{MIH_KIDS.freeLine}</p>
        </div>

        {/* hero visual — a "lesson card" built from interests */}
        <div className="win grid gap-4 p-5">
          <div className="tbar">
            <span className="title">A lesson for a dino kid</span>
          </div>
          <p className="font-display text-title-sm font-extrabold">The Dino Adventure</p>
          <div className="flex flex-wrap gap-2">
            {MIH_INTERESTS.map((i) => (
              <span key={i} className="chip">
                {i}
              </span>
            ))}
          </div>
          <p className="text-body text-muted">
            Tell us the age + one thing they love, and the whole 20 minutes gets built around it.
          </p>
        </div>
      </section>

      {/* ---------- FEATURES (Ello-style: verbs, one thing per card) ---------- */}
      <section className="grid gap-8">
        <h2 className="text-title">What your child gets</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MIH_FEATURES.map((f) => (
            <div key={f.title} className="win grid content-start gap-2 p-4">
              <span className="font-bold">{f.title}</span>
              <p className="text-body-sm text-muted">{f.what}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- METHOD (the 4-move cycle) ---------- */}
      <section id="method" className="grid gap-8">
        <h2 className="text-title">The method — 20 minutes, 4 moves</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MIH_METHOD.map((m) => (
            <div key={m.n} className="win grid content-start gap-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-extrabold text-lead">
                  {m.n}. {m.move}
                </span>
                <span className="chip bg-sun">{m.time}</span>
              </div>
              <p className="text-body-sm text-muted">{m.what}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- AGE BANDS + OUTCOME (Ello's stat mechanic) ---------- */}
      <section className="grid gap-8">
        <h2 className="text-title">Same method, harder as they grow</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {MIH_LEVELS.map((l) => (
            <div key={l.band} className="win grid content-start gap-2 p-4">
              <span className="font-pixel text-caption uppercase text-muted">{l.band} yrs</span>
              <span className="font-bold">{l.words} / lesson</span>
              <p className="text-body-sm text-muted">{l.goal}</p>
            </div>
          ))}
        </div>
        <div className="note bg-cream">
          <p className="font-display text-title-sm font-extrabold">{MIH_OUTCOME}</p>
        </div>
      </section>

      {/* ---------- TRUST (Ello's "we're parents too") ---------- */}
      <section className="grid gap-4">
        <h2 className="text-title">Built on a method, not a chatbot</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="win grid content-start gap-2 p-4">
            <span className="font-bold">The parent is in charge</span>
            <p className="text-body-sm text-muted">
              You run the 20 minutes. The AI only prepares the material to your child's age and interests.
            </p>
          </div>
          <div className="win grid content-start gap-2 p-4">
            <span className="font-bold">Minimal data, by design</span>
            <p className="text-body-sm text-muted">
              No child name, photo or voice needed. Your child never chats with an AI — the lesson is for you to run.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- EARLY ACCESS ---------- */}
      <section className="win grid gap-5 p-5 sm:p-6">
        <div className="grid gap-2">
          <h2 className="text-title-sm">Get early access</h2>
          <p className="text-body text-muted">
            One free 20-minute lesson, personalised to your child. Then tell us what to fix.
          </p>
        </div>
        {sent ? (
          <p className="note bg-mint">
            <span className="font-bold">Check your inbox.</span> We emailed you a one-click link to start. (In demo mode this
            just marks you in — real magic-link once the keys are set.)
          </p>
        ) : (
          <form className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]" onSubmit={onEarlyAccess}>
            <input
              className="field"
              type="email"
              required
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email"
            />
            <input
              className="field"
              placeholder="Child's age + what they love (e.g. 7, dinosaurs)"
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              aria-label="Child's age and interest"
            />
            <button className="btn" type="submit">
              Send my link
            </button>
          </form>
        )}
      </section>

      {/* ---------- ACADEMY (AI courses, coming soon) ---------- */}
      <section className="grid gap-6 border-t-2 border-ink pt-12">
        <div className="grid gap-3">
          <p className="font-pixel text-caption uppercase text-muted">{MIH_ACADEMY.eyebrow}</p>
          <h2 className="text-title">
            {MIH_ACADEMY.title} <Sticker>{MIH_ACADEMY.status}</Sticker>
          </h2>
          <p className="font-display text-title-sm font-extrabold">{MIH_ACADEMY.tagline}</p>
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
