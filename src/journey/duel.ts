// The duel of words in the theater. Colleagues have lines you can learn the comebacks to, by throwing the same line at somebody who knows it.
// The Dragon King has lines nobody has heard. The comebacks you know fit all the same, but for another reason.
import { rng, shuffle, type Rng } from './random'
import type { HeroId } from './content'

export interface Pair {
  /** The comeback. */
  back: string
  /** What a colleague says, and two lines of the Dragon King. */
  lines: [string, string, string]
  /** Comebacks that would fit nearly as well: never offered next to this one. */
  near: number[]
}

export const PAIRS: Pair[] = [
  { back: 'Time to buy a new one.', lines: ['My shield has seen a hundred battles!', 'You have broken my heart!', 'This crown is older than your whole country!'], near: [10, 13] },
  { back: 'She did. She says hello.', lines: ['Even my grandmother could beat you!', 'Nobody has ever escaped from my tower!', 'No woman would ever dance with you!'], near: [3, 6, 10] },
  { back: 'That is the catering.', lines: ['I smell fear!', 'Something terrible is coming your way!', 'Soon you will smell something burning!'], near: [8, 9, 12, 13, 15] },
  { back: 'Have you tried a ladder?', lines: ['You will never reach my level!', 'My treasure lies where no hand can reach!', 'Nobody can bring me down!'], near: [1, 10] },
  { back: 'Thank you, I knitted it myself.', lines: ['What an awful costume!', 'That is nothing but a web of lies!', 'Your whole plan hangs by a thread!'], near: [15] },
  { back: 'Not before breakfast.', lines: ['Fight me, you coward!', 'At dawn you shall die!', 'I swallow knights whole!'], near: [11, 12, 16] },
  { back: 'Two, if you count the horse.', lines: ['You do not have a single friend!', 'Your whole army is one man!', 'Not one soul will weep for you!'], near: [1] },
  { back: 'It comes off with soap.', lines: ['Fear is written all over your face!', 'I will leave my mark on this world!', 'Your name is a stain on history!'], near: [14, 16] },
  { back: 'My dentist says the same.', lines: ['This is going to hurt!', 'Your mouth will be your ruin!', 'I will pull you out by the roots!'], near: [2, 12, 15] },
  { back: 'Then close the window.', lines: ['A cold wind blows for you tonight!', 'My wings will bring the storm!', 'The winds of war are rising!'], near: [2] },
  { back: 'Did you look under the sofa?', lines: ['You have lost your courage!', 'I have lost my patience!', 'Nobody will ever find you!'], near: [0, 1, 3] },
  { back: 'The toilet is on the left.', lines: ['Let me through, or you will regret it!', 'I can no longer hold back my rage!', 'I have come a long way, and I will not wait!'], near: [5] },
  { back: 'That is in the second act.', lines: ['When do you finally fall over?', 'Your end is near!', 'One day you will beg for mercy!'], near: [2, 5, 8] },
  { back: 'It was like that when I got here.', lines: ['You ruined the whole scene!', 'My kingdom lies in ruins!', 'The whole world is on fire!'], near: [0, 2] },
  { back: 'Then stop standing on it.', lines: ['Something is pulling at my cape!', 'The whole world lies at my feet!', 'My own shadow is afraid of me!'], near: [7] },
  { back: 'I thought that was your face.', lines: ['Behold my terrible mask!', 'You have only seen the ugly side of war!', 'Soon you will look horror in the eye!'], near: [2, 4, 8] },
  { back: 'With milk and sugar?', lines: ['I drink the tears of my enemies!', 'My heart is black!', 'I will grind you to powder!'], near: [5, 7] },
  { back: 'Read the small print.', lines: ['I have sworn to destroy you!', 'It is written that I shall win!', 'My word is law!'], near: [] },
]
/** What you say without a comeback. */
export const STAMMER = ['I… like your shoes.', 'Er. Nice weather today.', 'Line? Line, please?', 'You… you are tall.', 'My sword says no.']
/** What a colleague says without one. */
export const NONSENSE = ['Um. Is it lunch yet?', 'I only took this part for the hat.', 'My mother is in the third row.', 'Nobody told me it was a duel.', 'That is… a very good point.', 'Can we start over?']

/** What you have picked up on stage. It survives the Meteor and every reunion. */
export interface Book {
  /** Lines you can throw at somebody, and those of them you know the comeback to. */
  heard: number[]
  known: number[]
  /** Lines of the Dragon King that are no surprise any more: twice the pair, plus one for the second. */
  used: number[]
  /** Shows you have played. The first one explains your choices, later ones leave them to your memory. */
  shows: number
}

/** One exchange that is over. */
export interface Turn {
  by: 'you' | 'foe'
  pair: number
  /** Which of the three lines. */
  line: number
  /** The comeback that was given, or null for nonsense. */
  said: number | null
  points: number
  learned: boolean
}
export interface StagePuzzle {
  type: 'stage'
  king: boolean
  foe: HeroId
  seed: number
  /** Lines of the Dragon King, as in the book. */
  script: number[]
  /** One number per exchange: does the colleague know the answer? */
  luck: number[]
  turns: Turn[]
}

export const LENGTH = { duel: 6, king: 5 }
export const lengthOf = (p: StagePuzzle): number => (p.king ? LENGTH.king : LENGTH.duel)
/** How often a colleague knows the comeback: to a line you know it to yourself, and to one you want to learn. */
export const KNOWS = { old: 0.25, fresh: 0.8 }
/** Points for a comeback you learn. It loses the exchange, but not for nothing. */
export const LESSON = 0.5
/** The Dragon King only comes for somebody with so many comebacks he has something new for. */
export const KING_FROM = LENGTH.king

const isNear = (a: number, b: number): boolean => PAIRS[a].near.includes(b) || PAIRS[b].near.includes(a)

/** What Claude remembers from the school play: three comebacks, and two lines he never had an answer to. */
export function startBook(seed: number): Book {
  const all = shuffle(PAIRS.map((_, i) => i), rng(seed * 977 + 5))
  const known: number[] = []
  for (const i of all) if (known.length < 3 && !known.some((k) => isNear(k, i))) known.push(i)
  return { known, heard: [...known, ...all.filter((i) => !known.includes(i)).slice(0, 2)], used: [], shows: 0 }
}

/** Unused lines of the Dragon King for every comeback you know. */
const surprises = (b: Book): number[][] => b.known.map((i) => [2 * i, 2 * i + 1].filter((x) => !b.used.includes(x)))
export const kingReady = (b: Book): boolean => surprises(b).filter((x) => x.length).length >= KING_FROM
/** Everything learned, and the Dragon King has nothing left to say. */
export const soldOut = (b: Book): boolean => b.known.length === PAIRS.length && !kingReady(b)

export function makeStage(r: Rng, king: boolean, book: Book, cast: HeroId[]): StagePuzzle {
  const luck = Array.from({ length: LENGTH.duel }, () => r())
  // The very first line you throw is answered: that is how it works.
  if (!book.shows) luck[1] = 0
  // Of the comebacks with the most surprises left first, so that they last.
  const script = king ? shuffle(shuffle(surprises(book).filter((x) => x.length), r).sort((a, b) => b.length - a.length).slice(0, LENGTH.king).map((x) => x[Math.floor(r() * x.length)]), r) : []
  const others = cast.filter((h) => h !== 'claude' && h !== 'barrel')
  return { type: 'stage', king, foe: king ? 'barrel' : others[Math.floor(r() * others.length)], seed: Math.floor(r() * 1e9), script, luck, turns: [] }
}

/** What happens next. Somebody opens with a line, and you pick: a comeback, or if it is your turn, a line. */
export interface Exchange {
  by: 'you' | 'foe'
  /** His line. */
  pair: number
  line: number
  /** Comebacks or lines to pick from. None: you do not know what to say. */
  options: number[]
}
export function exchange(p: StagePuzzle, book: Book): Exchange | null {
  const n = p.turns.length
  if (n >= lengthOf(p)) return null
  const r = rng(p.seed + n * 7919)
  const said = p.turns.map((t) => t.pair)
  /** The right one among up to three that do not fit. */
  const among = (pair: number) => shuffle([pair, ...shuffle(book.known.filter((i) => i !== pair && !isNear(i, pair)), r).slice(0, 3)], r)
  if (p.king) {
    const pair = Math.floor(p.script[n] / 2)
    return { by: 'foe', pair, line: 1 + (p.script[n] % 2), options: among(pair) }
  }
  const pool = (list: number[]) => {
    const rest = list.filter((i) => !said.includes(i))
    return shuffle(rest.length ? rest : list, r)
  }
  if (n % 2) {
    const open = book.heard.filter((i) => !book.known.includes(i))
    const fresh = open.length ? pool(open).slice(0, 2) : []
    // Mixed, so that the place does not give away which is which.
    return { by: 'you', pair: -1, line: 0, options: shuffle([...fresh, ...pool(book.known).slice(0, 4 - fresh.length)], r) }
  }
  // First something you can answer, then something new, then either.
  const news = shuffle(PAIRS.map((_, i) => i).filter((i) => !book.heard.includes(i)), r)
  const pair = news.length && (n === 2 || (n === 4 && p.luck[4] < 0.5)) ? news[0] : pool(book.known)[0]
  return { by: 'foe', pair, line: 0, options: book.known.includes(pair) ? among(pair) : [] }
}

/** Plays the next exchange with one of its options, or without any if there is none. The book learns at once. */
export function speak(p: StagePuzzle, book: Book, choice: number | null): Turn | null {
  const x = exchange(p, book)
  if (!x || (x.options.length ? choice === null || !x.options.includes(choice) : choice !== null)) return null
  let turn: Turn
  if (x.by === 'foe') {
    turn = { by: 'foe', pair: x.pair, line: x.line, said: choice, points: choice === x.pair ? 1 : 0, learned: false }
    if (!book.heard.includes(x.pair)) book.heard.push(x.pair)
    if (p.king) book.used.push(p.script[p.turns.length])
  } else {
    const pair = choice!
    const old = book.known.includes(pair)
    const right = p.luck[p.turns.length] < (old ? KNOWS.old : KNOWS.fresh)
    turn = { by: 'you', pair, line: 0, said: right ? pair : null, points: right ? (old ? 0 : LESSON) : 1, learned: right && !old }
    if (turn.learned) book.known.push(pair)
  }
  p.turns.push(turn)
  return turn
}

export const pointsOf = (p: StagePuzzle): number => p.turns.reduce((n, t) => n + t.points, 0)
export const shareOf = (p: StagePuzzle): number => pointsOf(p) / lengthOf(p)
