import { useEffect, useRef, useState } from 'react'
import { DinoGame, GROUND_Y, HIGH_Y, type Quest, type QuestKind } from './DinoGame'
import { speak } from '../lib/tts'

const MOVES = ['warmup', 'discover', 'play', 'speak'] as const
type MoveId = (typeof MOVES)[number]

const MOVE_META: Record<MoveId, { title: string; emoji: string; parent: string }> = {
  warmup: { title: 'Warm-up', emoji: '👋', parent: 'Saluda al dino y muévete con él. No hay prisa — deja que disfrute.' },
  discover: { title: 'Discover', emoji: '🔍', parent: 'Repite cada palabra en voz alta y pide a tu hijo que la diga contigo.' },
  play: { title: 'Play', emoji: '🎮', parent: 'Deja que juegue solo. Di las palabras con él cuando las escuche.' },
  speak: { title: 'Speak', emoji: '🗣️', parent: 'Pide que diga las palabras solo. ¡No importa si se equivoca!' },
}

const STEPS: Record<MoveId, string[]> = {
  warmup: ['Say hi', 'Move like a dino', 'The quest'],
  discover: ['Dino', 'Egg', 'Rock', 'Where is it?'],
  play: ['Egg', 'Rock', 'Eat', 'Egg 2', 'Rock 2', 'Egg up high', 'Rock up high'],
  speak: ['The words', 'The sentences', 'What did you find?'],
}

const NARRATION: Record<MoveId, string[]> = {
  warmup: [
    "Hello! It's English time! Say hi to Dino!",
    "Let's move like a dino! Walk! Walk! Roar! Eat! Eat!",
    "This is Dino. Look — an egg! And a rock! Dino lost his egg. Can you help him find it?",
  ],
  discover: [
    'Dino! Say it with me — dino! Dino! Dino!',
    'Egg! Say it with me — egg! Egg! Egg!',
    'Rock! Say it with me — rock! Rock! Rock!',
    'Now, where is it? Touch the right picture!',
  ],
  play: [
    'Find the egg! Walk, walk, walk!',
    'Find the rock! Walk, walk, walk!',
    'The dino is hungry! Find a leaf!',
    'Find another egg! Egg number two!',
    'Find another rock! Rock number two!',
    'The last egg is up high! Get it!',
    'The last rock is up high! Get it!',
  ],
  speak: [
    'Say the words! Dino! Egg! Rock! Walk! Eat! Roar!',
    'Now say the sentences! The dino is walking. The dino is eating. The dino is roaring!',
    'What did you find? Egg! And rock! You did it!',
  ],
}

const QUESTS: Quest[] = [
  { kind: 'egg', x: 680, y: GROUND_Y },
  { kind: 'rock', x: 680, y: GROUND_Y },
  { kind: 'leaf', x: 660, y: GROUND_Y },
  { kind: 'egg', x: 680, y: GROUND_Y },
  { kind: 'rock', x: 680, y: GROUND_Y },
  { kind: 'egg', x: 550, y: HIGH_Y },
  { kind: 'rock', x: 550, y: HIGH_Y },
]

const COLLECT_LINE: Record<QuestKind, string> = {
  egg: 'Roar! You found the egg!',
  rock: 'Roar! You found the rock!',
  leaf: 'Yum! The dino is eating!',
}

type Step = { move: MoveId; stepIdx: number; label: string; narration: string }
const ALL_STEPS: Step[] = MOVES.flatMap((m) => STEPS[m].map((label, i) => ({ move: m, stepIdx: i, label, narration: NARRATION[m][i] })))

const WORDS: [string, string][] = [['🦖', 'dino'], ['🥚', 'egg'], ['🪨', 'rock']]
const SENTENCES: [string, string][] = [
  ['🚶', 'The dino is walking.'],
  ['🍃', 'The dino is eating.'],
  ['🦖', 'The dino is roaring.'],
]

export function DinoLesson() {
  const [phase, setPhase] = useState<'intro' | 'lesson' | 'done'>('intro')
  const [idx, setIdx] = useState(0)
  const idxRef = useRef(idx)
  idxRef.current = idx

  const advance = () => {
    if (idxRef.current + 1 < ALL_STEPS.length) setIdx(idxRef.current + 1)
    else setPhase('done')
  }

  useEffect(() => {
    if (phase !== 'lesson') return
    const s = ALL_STEPS[idx]
    if (s.move === 'discover' && s.stepIdx === 3) return // the quiz owns its audio
    speak(s.narration)
  }, [phase, idx])

  if (phase === 'intro') return <Intro onStart={() => { setIdx(0); setPhase('lesson') }} />
  if (phase === 'done') return <Done onRestart={() => { setIdx(0); setPhase('intro') }} />

  const step = ALL_STEPS[idx]
  const moveIdx = MOVES.indexOf(step.move)
  const meta = MOVE_META[step.move]

  const onCollect = (kind: QuestKind) => {
    speak(COLLECT_LINE[kind])
    window.setTimeout(advance, 1700)
  }

  return (
    <div className="grid gap-4">
      {/* header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-pixel text-caption text-muted">
            {meta.emoji} {meta.title} · <span className="text-ink">{moveIdx + 1}</span> / 4
          </div>
          <div className="text-ui text-muted">~5 min · <span lang="es">{meta.parent}</span></div>
        </div>
        <div className="flex items-center gap-1.5 pt-1">
          {STEPS[step.move].map((_, i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-full border-2 border-ink"
              style={{ background: i <= step.stepIdx ? '#ffe14d' : '#ffffff' }}
            />
          ))}
        </div>
      </div>

      {/* move content */}
      <div className="rounded-2xl border-2 border-ink bg-paper p-4 shadow-pop-sm sm:p-6">
        {step.move === 'warmup' && <WarmUp stepIdx={step.stepIdx} onNext={advance} />}
        {step.move === 'discover' && step.stepIdx < 3 && <WordReveal word={WORDS[step.stepIdx]} onNext={advance} />}
        {step.move === 'discover' && step.stepIdx === 3 && <DiscoverQuiz onDone={advance} />}
        {step.move === 'play' && <DinoGame quest={QUESTS[step.stepIdx]} onCollect={onCollect} />}
        {step.move === 'speak' && <Speak stepIdx={step.stepIdx} onNext={advance} />}
      </div>
    </div>
  )
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="mx-auto grid max-w-md justify-items-center gap-4 text-center">
      <span className="font-pixel text-caption text-muted">LESSON 1 · DINOSAURS</span>
      <h1 className="font-display text-title leading-none">Dino Egg Hunt</h1>
      <img src="/dino-game/dino-side.svg" alt="" className="h-40 animate-bounce" />
      <p className="text-body text-muted">
        20 minutes · 4 moves. Your child will say <b className="text-ink">dino, egg, rock</b> and <b className="text-ink">walk, eat, roar</b>.
      </p>
      <div className="win rounded-xl p-3 text-left text-body-sm text-muted">
        <b className="text-ink">Para los padres:</b> siéntate con tu hijo y repite las palabras en voz alta con él. Al final, pídele que las diga solo. ¡No importa si se equivoca!
      </div>
      <button type="button" className="btn btn-sun" onClick={onStart}>Start ▶</button>
    </div>
  )
}

function Done({ onRestart }: { onRestart: () => void }) {
  useEffect(() => { speak('You found the lost egg! Well done, explorer!') }, [])
  return (
    <div className="mx-auto grid max-w-md justify-items-center gap-4 text-center">
      <div className="text-5xl">🎉</div>
      <h1 className="font-display text-title leading-none">You found the lost egg!</h1>
      <p className="text-body text-muted">
        You said <b className="text-ink">dino, egg, rock</b> — and <b className="text-ink">walk, eat, roar</b>. The baby dino has its egg back!
      </p>
      <div className="win rounded-xl p-3 text-body-sm text-muted">Next time, YOU make your own dino egg! 🥚✂️</div>
      <button type="button" className="btn btn-ghost" onClick={onRestart}>Play again</button>
    </div>
  )
}

function WarmUp({ stepIdx, onNext }: { stepIdx: number; onNext: () => void }) {
  if (stepIdx === 0) {
    return (
      <div className="grid justify-items-center gap-4 text-center">
        <img src="/dino-game/dino-side.svg" alt="Dino" className="h-40 animate-bounce" />
        <button type="button" className="btn btn-sun" onClick={() => { speak('Roar!'); onNext() }}>Say hi! 👋</button>
      </div>
    )
  }
  if (stepIdx === 1) {
    return (
      <div className="grid gap-4 text-center">
        <img src="/dino-game/dino-side.svg" alt="Dino" className="h-32 justify-self-center" />
        <div className="grid grid-cols-3 gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => speak('Walk! Walk! The dino is walking!')}>🚶 Walk</button>
          <button type="button" className="btn btn-ghost" onClick={() => speak('Roar! The dino is roaring!')}>🦖 Roar</button>
          <button type="button" className="btn btn-ghost" onClick={() => speak('Eat! Eat! The dino is eating!')}>🍃 Eat</button>
        </div>
        <button type="button" className="btn btn-sun justify-self-center" onClick={onNext}>I did it! 💪</button>
      </div>
    )
  }
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <div className="flex items-end gap-3">
        <img src="/dino-game/dino-side.svg" alt="Dino" className="h-24" />
        <span className="text-4xl">🥚</span>
        <span className="text-4xl">🪨</span>
      </div>
      <p className="text-body">Dino lost his egg. Help him find it!</p>
      <button type="button" className="btn btn-sun" onClick={onNext}>Let's go! 🚀</button>
    </div>
  )
}

function WordReveal({ word, onNext }: { word: [string, string]; onNext: () => void }) {
  const [emoji, w] = word
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <div className="text-7xl">{emoji}</div>
      <div className="font-display text-title lowercase">{w}</div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => speak(`${w}! ${w}! ${w}!`)}>🔊 Listen again</button>
      <button type="button" className="btn btn-sun" onClick={onNext}>I said it! ✓</button>
    </div>
  )
}

function DiscoverQuiz({ onDone }: { onDone: () => void }) {
  const [round, setRound] = useState(0)
  useEffect(() => { speak(`Where is the ${WORDS[round][1]}?`) }, [round])
  const tap = (w: string) => {
    if (w === WORDS[round][1]) {
      speak(`Yes! ${w}!`)
      if (round + 1 < WORDS.length) setRound(round + 1)
      else { speak('Great job!'); window.setTimeout(onDone, 900) }
    } else {
      speak('Try again!')
    }
  }
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <p className="text-body font-extrabold">Where is the {WORDS[round][1]}?</p>
      <div className="flex gap-3">
        {WORDS.map(([e, w]) => (
          <button key={w} type="button" className="btn btn-ghost px-4 py-2 text-4xl" onClick={() => tap(w)} aria-label={w}>{e}</button>
        ))}
      </div>
    </div>
  )
}

function Speak({ stepIdx, onNext }: { stepIdx: number; onNext: () => void }) {
  if (stepIdx === 0) {
    const all = [...WORDS, ['🚶', 'walk'], ['🍃', 'eat'], ['🦖', 'roar']] as [string, string][]
    return (
      <div className="grid gap-4">
        <div className="grid grid-cols-3 gap-2">
          {all.map(([e, w]) => (
            <button key={w} type="button" className="win justify-items-center rounded-xl p-2" onClick={() => speak(w)}>
              <span className="text-3xl">{e}</span>
              <b className="text-body">{w}</b>
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-sun justify-self-center" onClick={onNext}>I said them! ✓</button>
      </div>
    )
  }
  if (stepIdx === 1) {
    return (
      <div className="grid gap-4">
        <div className="grid gap-2">
          {SENTENCES.map(([e, s]) => (
            <button key={s} type="button" className="win flex items-center gap-3 rounded-xl p-3 text-left" onClick={() => speak(s)}>
              <span className="text-3xl">{e}</span>
              <b className="text-body">{s}</b>
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-sun justify-self-center" onClick={onNext}>I said them! ✓</button>
      </div>
    )
  }
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <p className="font-display text-title-sm">What did you find?</p>
      <div className="flex gap-3">
        <button type="button" className="btn btn-ghost px-4 text-3xl" onClick={() => speak('Egg!')}>🥚 Egg!</button>
        <button type="button" className="btn btn-ghost px-4 text-3xl" onClick={() => speak('Rock!')}>🪨 Rock!</button>
      </div>
      <button type="button" className="btn btn-sun" onClick={onNext}>We did it! 🎉</button>
    </div>
  )
}
