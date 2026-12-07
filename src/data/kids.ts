// Make It Happen Kids — the English-for-kids program (the Learning Hub).
// Content mirrors 03-course/kids-english/curriculum.md.
// English here to match the site; the parent-facing Spanish landing lives elsewhere later.

export const KIDS_DESC =
  'Live online English for kids 6\u201310, in small groups, built around what each child already loves. ' +
  'AI personalises every lesson; a teacher guides it.'

export const KIDS_INTERESTS = ['Dinosaurs', 'Football', 'Princesses', 'Cars', 'Animals', 'Minecraft']

export type KidsStep = { n: number; move: string; what: string; who: 'Teacher' | 'AI' | 'Teacher + AI' }

export const KIDS_METHOD: KidsStep[] = [
  { n: 1, move: 'Vocabulary', what: 'Words on the child\u2019s interest.', who: 'Teacher + AI' },
  { n: 2, move: 'Story', what: 'A personalised story with the child as the hero.', who: 'AI' },
  { n: 3, move: 'Speaking', what: 'Open questions that invite real answers.', who: 'Teacher' },
  { n: 4, move: 'Game', what: 'Quiz, matching and guessing on the new words.', who: 'AI' },
  { n: 5, move: 'Creativity', what: 'The child invents something and describes it.', who: 'Teacher + AI' },
  { n: 6, move: 'Progression', what: 'New grammar and vocab arrive through the same interest.', who: 'AI' },
]

export const KIDS_LEVELS = [
  { band: '6\u20137 yrs', name: 'First steps', what: 'Names colours and 5\u20138 things about their interest; answers \u201cIs it big or small?\u201d' },
  { band: '7\u20139 yrs', name: 'Growing', what: 'Full sentences (\u201cMy dinosaur is green and big\u201d); asks one question back.' },
  { band: '9\u201310 yrs', name: 'Confident', what: 'Describes their invention in 3\u20134 sentences and answers \u201cwhy\u201d.' },
]

export const KIDS_HOW = [
  { title: 'Small groups', what: '4\u20136 kids online, so everyone speaks.' },
  { title: 'Live', what: '45\u201360 minutes, once or twice a week.' },
  { title: 'Teacher + AI', what: 'The teacher teaches; AI personalises and generates the material.' },
  { title: 'Progress in Spanish', what: 'Parents get updates in their own language.' },
]

// Paste the kids waitlist URL (Google Form) here once it exists.
export const KIDS_WAITLIST_URL = ''
