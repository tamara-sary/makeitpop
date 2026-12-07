// Make It Happen Kids — the productised interest-led English program (post-pivot).
// Landing + beta-flow data. Mirrors 00-strategy/kids-bot-business-plan.md.

export const MIH_KIDS = {
  eyebrow: 'Make It Happen',
  hero: 'English, built around your child\u2019s world.',
  sub: 'No two kids learn the same. Make It Happen Kids turns what your child already loves \u2014 dinosaurs, football, drawing \u2014 into 20-minute English lessons that feel like play, not school.',
  cta: 'Get early access',
  ctaSecondary: 'See the method',
  label: 'English',
  freeLine: 'Free 20-minute lesson \u00b7 early access \u00b7 no payment',
}

export const MIH_FEATURES = [
  { title: 'A lesson starring your child', what: 'Every lesson starts from their obsession \u2014 not a generic animal.' },
  { title: '20 minutes, 4 moves', what: 'Warm-up \u2192 Discover \u2192 Play \u2192 Speak. Five minutes each, parent-led.' },
  { title: 'Adapts to their age', what: '6\u20137, 8\u20139, 10\u201311. Same method, harder words as they grow.' },
  { title: 'Progress you can see', what: 'Every word they say on their own is logged and recycled.' },
  { title: 'You run it, safely', what: 'The parent facilitates. Your child never chats with an AI.' },
]

export const MIH_METHOD = [
  { n: 1, move: 'Warm-up', time: '5 min', what: 'Connect to their interest and recycle last lesson\u2019s words \u2014 big images, audio says them aloud.' },
  { n: 2, move: 'Discover', time: '5 min', what: 'New words. Audio says them, your child repeats.' },
  { n: 3, move: 'Play', time: '5 min', what: 'Verbs in action \u2014 \u201cthe dino is eating\u201d, \u201cthe dino is walking\u201d.' },
  { n: 4, move: 'Speak', time: '5 min', what: 'Noun + verb pairs your child says on their own.' },
]

export const MIH_INTERESTS = ['Dinosaurs', 'Football', 'Princesses', 'Cars', 'Animals', 'Minecraft', 'Drawing', 'Space']

export const MIH_LEVELS = [
  { band: '6\u20137', words: '6 words', goal: 'Noun + verb pairs \u2014 \u201cThe dino is eating.\u201d' },
  { band: '8\u20139', words: '8 words', goal: 'Short sentences \u2014 \u201cThe big dino is eating leaves.\u201d' },
  { band: '10\u201311', words: '10 words', goal: 'Questions \u2014 \u201cWhich dino is bigger?\u201d' },
]

export const MIH_OUTCOME = '8 lessons = 1 theme = 40+ words your child speaks about what they love.'

export const MIH_ACADEMY = {
  eyebrow: 'Make It Happen',
  title: 'AI courses for designers & creators',
  tagline: 'Learn AI. Ship real work.',
  status: 'Coming soon',
  desc: 'Live, teacher-led, small groups. Build a real AI workflow on your own work \u2014 not prompts you collect.',
  cta: 'Notify me',
}

// Mock generated lesson (dinosaur, age 6\u20137) \u2014 used until the OpenAI key is wired.
export type LessonMove = { name: string; minutes: number; items: string[] }
export type MockLesson = { theme: string; band: string; parentNote: string; moves: LessonMove[] }

export const MOCK_LESSON: MockLesson = {
  theme: 'Dinosaurs',
  band: '6\u20137',
  parentNote:
    'Lee cada palabra en voz alta y pide a tu hijo que repita. Al final, que diga las parejas solo. \u00a1No importa si se equivoca!',
  moves: [
    { name: 'Warm-up', minutes: 5, items: ['dino \ud83e\udd96', 'tree \ud83c\udf33', 'egg \ud83e\udd5a'] },
    { name: 'Discover', minutes: 5, items: ['dino', 'egg', 'rock'] },
    { name: 'Play', minutes: 5, items: ['The dino is eating \ud83c\udf43', 'The dino is walking \ud83d\udeb6', 'The dino is roaring \ud83e\udd96'] },
    { name: 'Speak', minutes: 5, items: ['The dino is eating', 'The dino is walking', 'The dino is roaring'] },
  ],
}

export const FEEDBACK_DIFFICULTY = ['Too easy', 'Just right', 'Too hard'] as const
export const FEEDBACK_SPOKE = ['Yes', 'Partly', 'No'] as const
