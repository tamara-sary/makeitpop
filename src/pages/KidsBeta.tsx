import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { subscribe, isBillingConfigured } from '../lib/billing'
import { MOCK_LESSON, MIH_INTERESTS, FEEDBACK_DIFFICULTY, FEEDBACK_SPOKE } from '../data/mih'

type Step = 'signup' | 'profile' | 'lesson' | 'feedback' | 'share'

export default function KidsBeta() {
  const { user, sendMagicLink, signOut } = useAuth()
  const [step, setStep] = useState<Step>('signup')
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  // child profile
  const [age, setAge] = useState('')
  const [level, setLevel] = useState('Beginner')
  const [interest, setInterest] = useState(MIH_INTERESTS[0])

  // feedback
  const [difficulty, setDifficulty] = useState('')
  const [spoke, setSpoke] = useState('')
  const [note, setNote] = useState('')

  async function onSignup(e: React.FormEvent) {
    e.preventDefault()
    try {
      await sendMagicLink(email)
    } catch {
      // demo mode
    }
    setSent(true)
  }

  async function onSubscribe() {
    if (!user) return
    try {
      await subscribe(user.id, user.email ?? email)
    } catch {
      // demo mode / Paddle not configured
    }
  }

  const signedIn = Boolean(user)

  function advance(to: Step) {
    window.scrollTo(0, 0)
    setStep(to)
  }

  const moveColors = ['bg-sun', 'bg-mint', 'bg-pink', 'bg-sky']

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-8 px-4 py-8">
      {/* ---------- progress rail ---------- */}
      <div className="flex flex-wrap items-center gap-2">
        {(['signup', 'profile', 'lesson', 'feedback', 'share'] as Step[]).map((s, i) => (
          <span
            key={s}
            className={'chip ' + (step === s ? 'bg-pink' : '')}
            style={{ opacity: step === s ? 1 : 0.6 }}
          >
            {i + 1}. {s}
          </span>
        ))}
        {signedIn && (
          <button className="btn btn-ghost btn-sm ml-auto" onClick={() => signOut()}>
            Sign out
          </button>
        )}
      </div>

      {/* ---------- 1. signup (early access / magic link) ---------- */}
      {step === 'signup' && (
        <div className="win grid gap-5 p-5 sm:p-6">
          <div className="tbar">
            <span className="title">1 / 5 \u00b7 Early access</span>
          </div>
          <h1 className="text-title">Try one free lesson</h1>
          <p className="text-lead text-muted">
            Enter your email. We'll send a one-click link — no password. Then you'll build your child's first lesson.
          </p>
          {sent || signedIn ? (
            <div className="grid gap-4">
              <p className="note bg-mint">
                <span className="font-bold">Link sent (or signed in).</span> In demo mode, continue below.
              </p>
              <button className="btn" onClick={() => advance('profile')}>
                Continue &#8594;
              </button>
            </div>
          ) : (
            <form className="grid gap-4" onSubmit={onSignup}>
              <input
                className="field"
                type="email"
                required
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email"
              />
              <button className="btn" type="submit">
                Send my one-click link
              </button>
            </form>
          )}
        </div>
      )}

      {/* ---------- 2. child profile ---------- */}
      {step === 'profile' && (
        <div className="win grid gap-5 p-5 sm:p-6">
          <div className="tbar">
            <span className="title">2 / 5 \u00b7 Child profile</span>
          </div>
          <h1 className="text-title">Tell us about your child</h1>
          <div className="grid gap-4">
            <label className="grid gap-1">
              <span className="font-bold">Age</span>
              <input className="field" type="number" min={6} max={11} value={age} onChange={(e) => setAge(e.target.value)} placeholder="7" />
            </label>
            <label className="grid gap-1">
              <span className="font-bold">English level</span>
              <select className="field" value={level} onChange={(e) => setLevel(e.target.value)}>
                {['Beginner', 'Knows some', 'Confident'].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1">
              <span className="font-bold">What they love</span>
              <div className="flex flex-wrap gap-2">
                {MIH_INTERESTS.map((i) => (
                  <button
                    key={i}
                    type="button"
                    className={'chip ' + (interest === i ? 'bg-pink' : '')}
                    onClick={() => setInterest(i)}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </label>
            <button className="btn btn-sun" onClick={() => advance('lesson')}>
              Generate my free lesson &#8594;
            </button>
          </div>
        </div>
      )}

      {/* ---------- 3. the lesson ---------- */}
      {step === 'lesson' && (
        <div className="grid gap-5">
          <div className="win grid gap-5 p-5 sm:p-6">
            <div className="tbar">
              <span className="title">3 / 5 \u00b7 Your free lesson</span>
            </div>
            <div className="grid gap-2">
              <p className="font-pixel text-caption uppercase text-muted">
                Theme: {MOCK_LESSON.theme} \u00b7 age {MOCK_LESSON.band}
              </p>
              <h1 className="text-title">The Dino Adventure</h1>
              <p className="text-caption text-muted">
                Demo lesson \u2014 real generation goes live once the AI key is added.
              </p>
            </div>
            {MOCK_LESSON.moves.map((m, i) => (
              <div key={m.name} className="grid gap-3 border-2 border-ink p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-extrabold text-lead">
                    {i + 1}. {m.name}
                  </span>
                  <span className={'chip ' + moveColors[i % moveColors.length]}>{m.minutes} min</span>
                </div>
                <ul className="m-0 grid list-none gap-2 p-0">
                  {m.items.map((it) => (
                    <li key={it} className="text-body">
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="note bg-cream">
              <span className="font-bold">Para el padre / madre:</span> {MOCK_LESSON.parentNote}
            </p>
            <button className="btn" onClick={() => advance('feedback')}>
              We did it \u2014 leave feedback &#8594;
            </button>
          </div>
        </div>
      )}

      {/* ---------- 4. feedback ---------- */}
      {step === 'feedback' && (
        <div className="win grid gap-5 p-5 sm:p-6">
          <div className="tbar">
            <span className="title">4 / 5 \u00b7 Feedback</span>
          </div>
          <h1 className="text-title">How was it?</h1>
          <div className="grid gap-5">
            <div className="grid gap-2">
              <span className="font-bold">Was the level right?</span>
              <div className="flex flex-wrap gap-2">
                {FEEDBACK_DIFFICULTY.map((d) => (
                  <button key={d} type="button" className={'chip ' + (difficulty === d ? 'bg-pink' : '')} onClick={() => setDifficulty(d)}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <span className="font-bold">Did they speak on their own?</span>
              <div className="flex flex-wrap gap-2">
                {FEEDBACK_SPOKE.map((s) => (
                  <button key={s} type="button" className={'chip ' + (spoke === s ? 'bg-mint' : '')} onClick={() => setSpoke(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <label className="grid gap-1">
              <span className="font-bold">Anything to fix?</span>
              <textarea className="field" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional" />
            </label>
            <button className="btn btn-sun" onClick={() => advance('share')}>
              Submit & share &#8594;
            </button>
          </div>
        </div>
      )}

      {/* ---------- 5. share ---------- */}
      {step === 'share' && (
        <div className="win grid gap-5 p-5 sm:p-6">
          <div className="tbar">
            <span className="title">5 / 5 \u00b7 Share</span>
          </div>
          <h1 className="text-title">Thank you \u2014 you're in early access</h1>
          <p className="text-lead text-muted">
            Your feedback shapes the next lesson. If you know another parent who'd want a free lesson, send them here.
          </p>
          <div className="grid gap-3">
            <button
              className="btn"
              onClick={() => {
                try {
                  navigator.share?.({ title: 'Make It Happen Kids', text: 'A free personalised English lesson for your kid', url: location.origin + '/kids' })
                } catch {
                  /* no-op */
                }
              }}
            >
              Share with another parent
            </button>
            <button className="btn btn-ghost" onClick={() => advance('signup')}>
              Start over
            </button>
          </div>

          <div className="win grid gap-4 border-2 border-ink bg-sun p-5 sm:p-6">
            <div className="tbar">
              <span className="title">Keep going</span>
            </div>
            <h2 className="text-title">8 lessons a month, built around what they love</h2>
            <p className="text-body text-muted">
              €9/month. A new theme every month, and something real your child makes at the end.
            </p>
            <button className="btn" onClick={onSubscribe} disabled={!user}>
              Subscribe — €9/month &rarr;
            </button>
            {!isBillingConfigured() && (
              <p className="text-caption text-muted">Payments go live soon.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
