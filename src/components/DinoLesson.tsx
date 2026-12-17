// DinoLesson.tsx — 20-minute Lesson 1: "Dino Egg Hunt" (age 6–7, theme: Dinosaurs)
// 4 moves × ~5 min: Warm-up → Discover → Play → Speak
// No timers, no auto-advance. Steps advance only on completion.
// Kid UI is English. Parent note is Spanish.
// Josh voice (ElevenLabs) via speak() in src/lib/tts.ts.

import { useState, useEffect, useCallback } from 'react'
import { DinoGame, GROUND_Y, HIGH_Y, type Quest } from './DinoGame'
import { speak } from '../lib/tts'

// ─── palette (inline, no CSS vars in const scope) ─────────────────────────────
const C = {
  ink:   '#161616',
  cream: '#fff6e5',
  pink:  '#ff7ac6',
  sun:   '#ffe14d',
  mint:  '#8fe3c1',
  sky:   '#a9d8ff',
  leaf:  '#56633c',
}

// ─── step types ───────────────────────────────────────────────────────────────
type StepKind =
  | 'greeting'    // Warm-up 1: tap the dino
  | 'tpr'         // Warm-up 2: TPR buttons
  | 'hook'        // Warm-up 3: quest intro
  | 'teach-word'  // Discover 1-3: teach a noun
  | 'quiz'        // Discover 4: tap-the-right-picture
  | 'quest'       // Play 1-7: canvas game quest
  | 'word-cards'  // Speak 1: tap 6 cards
  | 'sentences'   // Speak 2: 3 sentences
  | 'finale'      // Speak 3: well done

interface Step {
  id: string
  move: 1|2|3|4
  kind: StepKind
  narration: string        // spoken on enter
  parentNote: string       // Spanish, shown as parent tip
  // kind-specific extras
  word?: 'dino'|'egg'|'rock'  // for teach-word
  quest?: Quest                // for quest steps
  questPrompt?: string         // spoken at quest start
  questCollect?: string        // spoken after collect
}

// ─── ALL_STEPS ────────────────────────────────────────────────────────────────
const ALL_STEPS: Step[] = [
  // ── Move 1: Warm-up ─────────────────────────────────────────────────────────
  {
    id: 'warmup-1', move: 1, kind: 'greeting',
    narration: 'Hello! It\'s English time! Say hi to Dino!',
    parentNote: 'Pide a tu hijo que toque al dinosaurio.',
  },
  {
    id: 'warmup-2', move: 1, kind: 'tpr',
    narration: 'Now, move like a dino!',
    parentNote: 'Ayuda a tu hijo a moverse como un dinosaurio.',
  },
  {
    id: 'warmup-3', move: 1, kind: 'hook',
    narration: 'This is Dino. Look — an EGG! And a ROCK! Dino lost his egg. Can you help him find it?',
    parentNote: 'Pregunta: ¿Puedes ayudar al dino?',
  },

  // ── Move 2: Discover ────────────────────────────────────────────────────────
  {
    id: 'discover-dino', move: 2, kind: 'teach-word',
    word: 'dino',
    narration: 'Dino! Say it with me — dino! Dino! Dino!',
    parentNote: 'Ayuda a tu hijo a repetir la palabra.',
  },
  {
    id: 'discover-egg', move: 2, kind: 'teach-word',
    word: 'egg',
    narration: 'Egg! Say it with me — egg! Egg! Egg!',
    parentNote: 'Repite con tu hijo: egg, egg, egg.',
  },
  {
    id: 'discover-rock', move: 2, kind: 'teach-word',
    word: 'rock',
    narration: 'Rock! Say it with me — rock! Rock! Rock!',
    parentNote: 'Repite con tu hijo: rock, rock, rock.',
  },
  {
    id: 'discover-quiz', move: 2, kind: 'quiz',
    narration: 'Now — can you find it? Tap the right picture!',
    parentNote: 'Deja que tu hijo toque la imagen correcta.',
  },

  // ── Move 3: Play (7 quests) ──────────────────────────────────────────────────
  {
    id: 'play-1', move: 3, kind: 'quest',
    narration: 'Find the egg! Walk, walk, walk!',
    parentNote: 'Ayuda a tu hijo a caminar hasta el huevo.',
    quest: { kind: 'egg',  x: 580, y: GROUND_Y },
    questPrompt:  'Find the egg! Walk, walk, walk!',
    questCollect: 'egg!',
  },
  {
    id: 'play-2', move: 3, kind: 'quest',
    narration: 'Find the rock! Walk, walk, walk!',
    parentNote: 'Ayuda a tu hijo a encontrar la piedra.',
    quest: { kind: 'rock', x: 580, y: GROUND_Y },
    questPrompt:  'Find the rock! Walk, walk, walk!',
    questCollect: 'rock!',
  },
  {
    id: 'play-3', move: 3, kind: 'quest',
    narration: 'The dino is hungry! Find a leaf!',
    parentNote: 'El dino tiene hambre — a buscar una hoja.',
    quest: { kind: 'leaf', x: 580, y: GROUND_Y },
    questPrompt:  'The dino is hungry! Find a leaf!',
    questCollect: 'Yum! The dino is eating!',
  },
  {
    id: 'play-4', move: 3, kind: 'quest',
    narration: 'Find another egg! Egg number two!',
    parentNote: 'Busca el segundo huevo.',
    quest: { kind: 'egg',  x: 580, y: GROUND_Y },
    questPrompt:  'Find another egg! Egg number two!',
    questCollect: 'egg!',
  },
  {
    id: 'play-5', move: 3, kind: 'quest',
    narration: 'Find another rock! Rock number two!',
    parentNote: 'Busca la segunda piedra.',
    quest: { kind: 'rock', x: 580, y: GROUND_Y },
    questPrompt:  'Find another rock! Rock number two!',
    questCollect: 'rock!',
  },
  {
    id: 'play-6', move: 3, kind: 'quest',
    narration: 'The last egg is up high! Get it!',
    parentNote: 'Este huevo está en lo alto — ¡a saltar!',
    quest: { kind: 'egg',  x: 560, y: HIGH_Y },
    questPrompt:  'The last egg is up high! Get it!',
    questCollect: 'egg!',
  },
  {
    id: 'play-7', move: 3, kind: 'quest',
    narration: 'The last rock is up high! Get it!',
    parentNote: 'La última piedra está arriba.',
    quest: { kind: 'rock', x: 560, y: HIGH_Y },
    questPrompt:  'The last rock is up high! Get it!',
    questCollect: 'rock!',
  },

  // ── Move 4: Speak ───────────────────────────────────────────────────────────
  {
    id: 'speak-cards', move: 4, kind: 'word-cards',
    narration: 'Let\'s say the words! Tap each one.',
    parentNote: 'Toca cada tarjeta y repite la palabra en voz alta.',
  },
  {
    id: 'speak-sentences', move: 4, kind: 'sentences',
    narration: 'Now the sentences! Say them with me.',
    parentNote: 'Escucha la frase y anima a tu hijo a repetirla.',
  },
  {
    id: 'speak-finale', move: 4, kind: 'finale',
    narration: 'You found the lost egg! Well done, explorer!',
    parentNote: '¡Enhorabuena! Siguiente vez, ¡tu hijo hará su propio huevo de dino!',
  },
]

// ─── step index helpers ───────────────────────────────────────────────────────
const STEPS_BY_MOVE: Record<1|2|3|4, Step[]> = {
  1: ALL_STEPS.filter(s => s.move === 1),
  2: ALL_STEPS.filter(s => s.move === 2),
  3: ALL_STEPS.filter(s => s.move === 3),
  4: ALL_STEPS.filter(s => s.move === 4),
}

// ─── word visuals ──────────────────────────────────────────────────────────────
const WORD_CARDS = [
  { word: 'dino',  emoji: '🦖', bg: C.mint },
  { word: 'egg',   emoji: '🥚', bg: C.sun  },
  { word: 'rock',  emoji: '🪨', bg: '#d4cfc8' },
  { word: 'walk',  emoji: '🚶', bg: C.sky  },
  { word: 'eat',   emoji: '🍃', bg: C.mint },
  { word: 'roar',  emoji: '🦖', bg: C.pink },
]

const SENTENCES = [
  'The dino is walking.',
  'The dino is eating.',
  'The dino is roaring.',
]

const QUIZ_ROUNDS: Array<{ target: 'dino'|'egg'|'rock'; items: Array<{ word:string; emoji:string }> }> = [
  { target: 'dino', items: [{ word:'dino', emoji:'🦖' }, { word:'egg', emoji:'🥚' }, { word:'rock', emoji:'🪨' }] },
  { target: 'egg',  items: [{ word:'rock', emoji:'🪨' }, { word:'dino', emoji:'🦖' }, { word:'egg', emoji:'🥚' }] },
  { target: 'rock', items: [{ word:'egg', emoji:'🥚' }, { word:'rock', emoji:'🪨' }, { word:'dino', emoji:'🦖' }] },
]

const MOVE_LABELS: Record<number, string> = { 1:'Warm-up', 2:'Discover', 3:'Play', 4:'Speak' }

// ─────────────────────────────────────────────────────────────────────────────
export function DinoLesson() {
  const [stepIdx, setStepIdx] = useState(0)
  // quiz sub-state
  const [quizRound,  setQuizRound]  = useState(0)
  const [quizFeedback, setQuizFeedback] = useState<'correct'|'wrong'|null>(null)
  // tpr sub-state
  const [tprDone, setTprDone] = useState<Set<string>>(new Set())
  // greet sub-state
  const [dinoTapped, setDinoTapped] = useState(false)
  // sentences sub-state
  const [sentIdx, setSentIdx] = useState(0)
  // speak cards sub-state  
  const [cardsDone, setCardsDone] = useState<Set<string>>(new Set())
  // play collected totals
  const [eggs,  setEggs]  = useState(0)
  const [rocks, setRocks] = useState(0)

  const step = ALL_STEPS[stepIdx]!
  const moveSteps = STEPS_BY_MOVE[step.move]
  const dotIndex  = moveSteps.findIndex(s => s.id === step.id)

  const advance = useCallback(() => {
    if (stepIdx < ALL_STEPS.length - 1) {
      const next = ALL_STEPS[stepIdx + 1]!
      setStepIdx(stepIdx + 1)
      // reset sub-states for the next step
      setQuizRound(0); setQuizFeedback(null)
      setDinoTapped(false); setTprDone(new Set())
      setSentIdx(0); setCardsDone(new Set())
      setTimeout(() => speak(next.narration), 150)
    }
  }, [stepIdx])

  // speak narration on first mount + step change
  useEffect(() => { speak(step.narration) }, [step.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── quest onCollect ──
  const handleCollect = useCallback((kind: Quest['kind']) => {
    const s = ALL_STEPS[stepIdx]!
    if (s.questCollect) speak(s.questCollect)
    if (kind === 'egg')  setEggs(e  => e + 1)
    if (kind === 'rock') setRocks(r => r + 1)
    setTimeout(advance, 1200)
  }, [stepIdx, advance])

  // ── render helpers ─────────────────────────────────────────────────────────

  const DotTracker = () => (
    <div className="flex gap-2 items-center">
      {moveSteps.map((s, i) => (
        <span
          key={s.id}
          className="rounded-full border-2 transition-all"
          style={{
            width: 12, height: 12,
            borderColor: C.ink,
            background: i <= dotIndex ? C.ink : 'transparent',
          }}
        />
      ))}
    </div>
  )

  const ParentBar = () => (
    <div
      className="w-full px-4 py-2 flex items-center gap-3 text-sm border-b-2"
      style={{ background: C.sky, borderColor: C.ink, fontFamily: 'var(--font-sans)' }}
    >
      <span className="font-pixel text-xs" style={{ color: C.ink }}>
        Movimiento {step.move} de 4 · ~5 min
      </span>
      <span style={{ color: C.ink, opacity: 0.75 }}> · </span>
      <span style={{ color: C.ink }}>{step.parentNote}</span>
    </div>
  )

  const Header = () => (
    <div className="flex items-center justify-between px-4 pt-3 pb-1">
      <div className="flex items-center gap-2">
        <span className="font-pixel text-xs px-2 py-1 border-2 rounded"
          style={{ background: C.sun, borderColor: C.ink, color: C.ink }}>
          {MOVE_LABELS[step.move]}
        </span>
        <DotTracker />
      </div>
      {/* egg/rock counter (Play only) */}
      {step.move === 3 && (
        <div className="flex gap-3 text-sm font-bold" style={{ color: C.ink }}>
          <span>🥚 ×{eggs}</span>
          <span>🪨 ×{rocks}</span>
        </div>
      )}
    </div>
  )

  // ── step renderers ─────────────────────────────────────────────────────────

  const renderGreeting = () => (
    <div className="flex flex-col items-center gap-6 p-6">
      <p className="text-center font-display text-2xl" style={{ color: C.ink }}>
        Hello! It's English time!
      </p>
      <button
        onClick={() => { speak('Roar!'); setDinoTapped(true) }}
        className="text-8xl active:scale-95 transition-transform cursor-pointer select-none"
        style={{ lineHeight: 1 }}
        aria-label="Tap the dino"
      >
        🦖
      </button>
      <p className="text-sm text-center" style={{ color: C.ink, opacity: 0.75 }}>
        Tap the dino! Say hi!
      </p>
      {dinoTapped && (
        <button className="btn btn-sun" onClick={advance}>
          Next →
        </button>
      )}
    </div>
  )

  const TPR_BUTTONS = [
    { label: '🚶 Walk', lines: ['Walk!', 'Walk!', 'The dino is walking!'],  id: 'walk' },
    { label: '🦖 Roar', lines: ['Roar!', 'Roar!', 'The dino is roaring!'], id: 'roar' },
    { label: '🍃 Eat',  lines: ['Eat!',  'Eat!',  'The dino is eating!'],   id: 'eat'  },
  ]

  const renderTPR = () => (
    <div className="flex flex-col items-center gap-6 p-6">
      <p className="font-display text-xl text-center" style={{ color: C.ink }}>Move like a dino!</p>
      <div className="flex gap-3 flex-wrap justify-center">
        {TPR_BUTTONS.map(b => (
          <button
            key={b.id}
            className="btn btn-mint text-lg px-5 py-3"
            onClick={() => {
              b.lines.forEach((l, i) => setTimeout(() => speak(l), i * 700))
              setTprDone(prev => new Set([...prev, b.id]))
            }}
            style={{ background: tprDone.has(b.id) ? C.sun : C.mint }}
          >
            {b.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-center" style={{ color: C.ink, opacity: 0.6 }}>
        Tap each one — then copy with your body!
      </p>
      {tprDone.size >= 1 && (
        <button className="btn btn-sun" onClick={advance}>Next →</button>
      )}
    </div>
  )

  const renderHook = () => (
    <div className="flex flex-col items-center gap-6 p-6">
      <div className="flex items-center gap-6 text-6xl">
        <span>🦖</span>
        <span
          className="text-4xl font-display"
          style={{ background: C.sun, border: `2px solid ${C.ink}`, padding: '4px 10px', boxShadow: `3px 3px 0 ${C.ink}` }}
        >+</span>
        <span>🥚</span>
        <span
          className="text-4xl font-display"
          style={{ background: C.sun, border: `2px solid ${C.ink}`, padding: '4px 10px', boxShadow: `3px 3px 0 ${C.ink}` }}
        >+</span>
        <span>🪨</span>
      </div>
      <p className="text-center font-display text-xl max-w-sm" style={{ color: C.ink }}>
        Dino lost his <span className="pop-sticker">egg</span>.
        <br />Can you help him find it?
      </p>
      <button className="btn btn-sun" onClick={advance}>Let's go! 🦖</button>
    </div>
  )

  const TEACH_WORD_DATA: Record<string, { emoji: string; bg: string }> = {
    dino: { emoji: '🦖', bg: C.mint },
    egg:  { emoji: '🥚', bg: C.sun  },
    rock: { emoji: '🪨', bg: '#d4cfc8' },
  }

  const renderTeachWord = () => {
    const word = step.word!
    const { emoji, bg } = TEACH_WORD_DATA[word]!
    return (
      <div className="flex flex-col items-center gap-6 p-6">
        <div
          className="flex flex-col items-center gap-3 p-6 border-2"
          style={{ background: bg, borderColor: C.ink, boxShadow: `5px 5px 0 ${C.ink}` }}
        >
          <span className="text-8xl">{emoji}</span>
          <span className="font-display text-5xl font-black" style={{ color: C.ink }}>
            {word}
          </span>
        </div>
        <p className="text-center text-lg" style={{ color: C.ink }}>
          Say it with me —{' '}
          <strong>{word}! {word}! {word}!</strong>
        </p>
        <div className="flex gap-3">
          <button
            className="btn btn-ghost"
            onClick={() => { speak(`${word}! ${word}! ${word}!`) }}
          >
            🔊 Hear it
          </button>
          <button className="btn btn-sun" onClick={advance}>Next →</button>
        </div>
      </div>
    )
  }

  const renderQuiz = () => {
    const round = QUIZ_ROUNDS[quizRound]!
    return (
      <div className="flex flex-col items-center gap-5 p-6">
        <p className="font-display text-xl text-center" style={{ color: C.ink }}>
          Where is the <span className="pop-sticker">{round.target}</span>?
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
          {round.items.map(item => {
            const isTarget = item.word === round.target
            return (
              <button
                key={item.word}
                className="flex flex-col items-center gap-2 p-4 border-2 cursor-pointer transition-all active:scale-95"
                style={{
                  background: quizFeedback === 'correct' && isTarget ? C.mint : C.cream,
                  borderColor: C.ink,
                  boxShadow: `4px 4px 0 ${C.ink}`,
                  minWidth: 90,
                }}
                onClick={() => {
                  if (quizFeedback === 'correct') return
                  if (isTarget) {
                    speak('Well done!')
                    setQuizFeedback('correct')
                    setTimeout(() => {
                      if (quizRound < QUIZ_ROUNDS.length - 1) {
                        setQuizRound(r => r + 1)
                        setQuizFeedback(null)
                        speak(QUIZ_ROUNDS[quizRound + 1]!.target + '!')
                      } else {
                        advance()
                      }
                    }, 1000)
                  } else {
                    speak('Try again!')
                    setQuizFeedback('wrong')
                    setTimeout(() => setQuizFeedback(null), 800)
                  }
                }}
              >
                <span className="text-5xl">{item.emoji}</span>
                <span className="font-display text-lg" style={{ color: C.ink }}>{item.word}</span>
              </button>
            )
          })}
        </div>
        {quizFeedback === 'correct' && (
          <p className="font-display text-lg" style={{ color: C.leaf }}>✓ Well done!</p>
        )}
        {quizFeedback === 'wrong' && (
          <p className="font-display text-lg" style={{ color: C.pink }}>Try again!</p>
        )}
        <p className="text-xs" style={{ color: C.ink, opacity: 0.5 }}>Round {quizRound + 1} of {QUIZ_ROUNDS.length}</p>
      </div>
    )
  }

  const renderQuest = () => (
    <div className="flex flex-col h-full">
      {/* quest prompt banner */}
      <div
        className="px-4 py-2 border-b-2 font-display text-base text-center"
        style={{ background: C.sun, borderColor: C.ink, color: C.ink }}
      >
        {step.narration}
      </div>
      {/* game canvas fills remaining height */}
      <div className="flex-1 relative" style={{ minHeight: 320 }}>
        <DinoGame
          key={step.id}
          quest={step.quest!}
          onCollect={handleCollect}
        />
      </div>
    </div>
  )

  const renderWordCards = () => (
    <div className="flex flex-col items-center gap-5 p-6">
      <p className="font-display text-xl text-center" style={{ color: C.ink }}>
        Tap each word — then say it!
      </p>
      <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
        {WORD_CARDS.map(c => (
          <button
            key={c.word}
            className="flex flex-col items-center gap-1 p-3 border-2 active:scale-95 transition-transform"
            style={{
              background: cardsDone.has(c.word) ? C.mint : c.bg,
              borderColor: C.ink,
              boxShadow: `3px 3px 0 ${C.ink}`,
            }}
            onClick={() => { speak(c.word); setCardsDone(prev => new Set([...prev, c.word])) }}
          >
            <span className="text-3xl">{c.emoji}</span>
            <span className="font-display text-sm font-black" style={{ color: C.ink }}>{c.word}</span>
          </button>
        ))}
      </div>
      {cardsDone.size >= 3 && (
        <button className="btn btn-sun" onClick={advance}>Next →</button>
      )}
    </div>
  )

  const renderSentences = () => {
    const sent = SENTENCES[sentIdx]!
    return (
      <div className="flex flex-col items-center gap-6 p-6">
        <p className="text-sm" style={{ color: C.ink, opacity: 0.6 }}>
          Sentence {sentIdx + 1} of {SENTENCES.length}
        </p>
        <div
          className="p-5 border-2 text-center"
          style={{ background: C.cream, borderColor: C.ink, boxShadow: `4px 4px 0 ${C.ink}` }}
        >
          <p className="font-display text-2xl font-black" style={{ color: C.ink }}>{sent}</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-ghost" onClick={() => speak(sent)}>
            🔊 Hear it
          </button>
          <button
            className="btn btn-sun"
            onClick={() => {
              if (sentIdx < SENTENCES.length - 1) {
                setSentIdx(i => i + 1)
                setTimeout(() => speak(SENTENCES[sentIdx + 1]!), 150)
              } else {
                advance()
              }
            }}
          >
            Said it! ✓
          </button>
        </div>
        {/* progress dots */}
        <div className="flex gap-2">
          {SENTENCES.map((_, i) => (
            <span key={i} className="rounded-full border-2"
              style={{ width: 10, height: 10, borderColor: C.ink, background: i <= sentIdx ? C.ink : 'transparent' }} />
          ))}
        </div>
      </div>
    )
  }

  const renderFinale = () => (
    <div className="flex flex-col items-center gap-6 p-6 text-center">
      <p className="font-display text-3xl font-black" style={{ color: C.ink }}>
        🎉 You found the lost egg!
      </p>
      <p className="font-display text-xl" style={{ color: C.ink }}>
        Well done, explorer!
      </p>
      <div className="flex gap-2 text-5xl">🥚🥚🥚🪨🪨🪨</div>
      <div
        className="mt-2 p-4 border-2 max-w-xs"
        style={{ background: C.sun, borderColor: C.ink, boxShadow: `4px 4px 0 ${C.ink}` }}
      >
        <p className="font-display text-sm" style={{ color: C.ink }}>
          🦕 Next time, YOU make your own dino egg!
        </p>
      </div>
      <button className="btn btn-sun" onClick={() => speak('The dino is roaring!')}>
        🔊 Dino says well done!
      </button>
    </div>
  )

  // ── top-level render ───────────────────────────────────────────────────────
  const isQuestStep = step.kind === 'quest'

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ background: C.cream, fontFamily: 'var(--font-sans)', color: C.ink }}
    >
      <ParentBar />
      <Header />
      {/* step content — game needs flex-1 to fill height; others are scroll */}
      <div className={isQuestStep ? 'flex flex-col flex-1 overflow-hidden' : 'flex-1 overflow-y-auto'}>
        {step.kind === 'greeting'    && renderGreeting()}
        {step.kind === 'tpr'         && renderTPR()}
        {step.kind === 'hook'        && renderHook()}
        {step.kind === 'teach-word'  && renderTeachWord()}
        {step.kind === 'quiz'        && renderQuiz()}
        {step.kind === 'quest'       && renderQuest()}
        {step.kind === 'word-cards'  && renderWordCards()}
        {step.kind === 'sentences'   && renderSentences()}
        {step.kind === 'finale'      && renderFinale()}
      </div>
    </div>
  )
}
