import { Burst, DesignWithStickies, PopButton, SiteFooter, Ticker } from './parts'
import Showcase from './Showcase'
import { useIntro } from './Intro'

// A · POSTER: one loud pink field, condensed headline ending in a POP! burst, the real design slapped with stickies.
export default function LandingA() {
  const intro = useIntro()
  return (
    <div className={'landing overflow-x-clip ' + (intro.heroIn ? 'hero-in' : '')}>
      {intro.overlay}
      <section className="relative border-b-2 border-ink bg-pop-pink">
        <div className="halftone halftone-hero pointer-events-none absolute inset-0" style={{ ['--dot-size' as string]: '13px', ['--dot-alpha' as string]: '22%' }} />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-24 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-20">
          <div>
            <p className="caption-box mb-6 inline-block">Live AI courses for designers, makers + builders</p>
            <h1 className="cond grid text-[clamp(72px,11.5vw,176px)] uppercase leading-[0.86] text-ink">
              <span className="hero-line">Learn AI.</span>
              <span className="hero-line">Ship it.</span>
              <span className="hero-line whitespace-nowrap">Make it{' '}
                <Burst className="ml-1 h-[1.25em] w-[1.6em] align-middle text-[0.62em] -rotate-6" spikes={16}>
                  <span className="text-ink">POP!</span>
                </Burst>
              </span>
            </h1>
            <p className="mt-8 max-w-[34ch] text-lead font-medium text-ink">
              Bring one real project and leave with it shipped — a working AI workflow, not a folder of notes.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <PopButton />
              <a href="#what" className="font-bold text-ink underline decoration-2 underline-offset-4">How it works</a>
            </div>
          </div>
          <DesignWithStickies className="hero-design mx-auto w-full max-w-[620px]" />
        </div>
      </section>

      <Ticker className="cond bg-ink text-[clamp(28px,4vw,48px)] uppercase text-pop-sun" words={['Learn AI', 'Ship real work', 'Two live sessions', 'Your project, shipped', 'No toy demos', 'Make it happen']} />

      <section className="border-y-2 border-ink bg-pop-sun">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="cond text-[clamp(44px,6vw,80px)] uppercase">You've used AI. Have you shipped your portfolio with it?</h2>
            <p className="mt-6 max-w-[52ch] text-lead">
              Courses dump theory. Tutorials end in toy demos. You leave with notes, not a result. Here, you leave with something real.
            </p>
            <p className="mt-6 font-display text-title-sm font-extrabold">Built by a designer who ships — two live websites and an AI-tutor product. Not theory. <span className="font-sans text-lead font-medium">Tamara, product designer</span></p>
          </div>
          <div className="relative mx-auto w-[min(360px,80vw)]">
            <img src="/brand/apple.webp" alt="The Make It Pop apple, looking surprised" className="apple-hop relative w-full" />
          </div>
        </div>
      </section>

      <Showcase />


      <section className="relative overflow-hidden border-b-2 border-ink bg-pop-blue">
        <div className="halftone halftone-hero pointer-events-none absolute inset-y-0 right-0 w-1/3 max-lg:hidden" style={{ ['--dot-alpha' as string]: '30%' }} />
        <div className="relative mx-auto grid max-w-5xl justify-items-center gap-8 px-4 py-24 text-center sm:px-6">
          <h2 className="cond text-[clamp(56px,9vw,128px)] uppercase text-ink">Your first project<br />is waiting</h2>
          <p className="max-w-[40ch] text-lead text-ink">Get on the waitlist. First-come, first-served — 8–15 seats.</p>
          <PopButton />
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
