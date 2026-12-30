// The claw machine: it only ever gets the top one of a pile, and there are only so many coins.
// Everybody wishes for two kinds of plush, always the same two. Whoever gets both is happy, and nothing else counts.
import type { Goals, HeroId } from './puzzles'

export type Plush = 'slime' | 'ghost' | 'jelly' | 'shroom' | 'bird'
export const LETTERS: Record<string, Plush> = { s: 'slime', g: 'ghost', j: 'jelly', m: 'shroom', B: 'bird' }
export interface Claw {
  type: 'claw'
  name: string
  /** One word per pile, one letter per plush, from top to bottom. */
  piles: string[]
  coins: number
  /** Every happy friend throws in a coin, once. */
  tips?: boolean
  goals: Goals
}
/** No two of them wish for the same. */
export const WISHES: Record<HeroId, [Plush, Plush]> = {
  claude: ['bird', 'slime'], airis: ['shroom', 'jelly'], herring: ['jelly', 'bird'], barrel: ['slime', 'shroom'],
  vincent: ['ghost', 'slime'], cider: ['jelly', 'ghost'], tofa: ['ghost', 'shroom'], wifi: ['bird', 'ghost'],
}
/** Which pile it went to, one after the other. */
export type Grabs = number[]

const PLUSH = new WeakMap<Claw, Plush[][]>()
export const pilesOf = (p: Claw): Plush[][] => {
  let all = PLUSH.get(p)
  if (!all) PLUSH.set(p, (all = p.piles.map((w) => [...w].map((c) => LETTERS[c]))))
  return all
}
export const taken = (grabs: Grabs, pile: number): number => grabs.filter((g) => g === pile).length
/** What it got, in order. */
export function prizes(p: Claw, grabs: Grabs): Plush[] {
  const at = p.piles.map(() => 0)
  return grabs.map((pile) => pilesOf(p)[pile][at[pile]++])
}

/** Takes everything they wish for out of the bag, or nothing if something is missing. */
function give(bag: Plush[], people: HeroId[]): Plush[] | null {
  const left = [...bag]
  for (const kind of people.flatMap((id) => WISHES[id])) {
    const at = left.indexOf(kind)
    if (at < 0) return null
    left.splice(at, 1)
  }
  return left
}
/** Every group there is, the largest ones first. */
const groups = (crew: HeroId[]): HeroId[][] => crew.reduce<HeroId[][]>((all, id) => [...all, ...all.map((g) => [...g, id])], [[]]).sort((a, b) => b.length - a.length)
export interface Shared {
  /** Whoever has got both. */
  happy: HeroId[]
  /** Which of their two wishes everybody has got. */
  has: Record<string, [boolean, boolean]>
  /** What nobody wishes for, or not any more. */
  rest: Plush[]
}
/** Who gets what: as many as possible are happy, and whoever is happy already stays it if that works. */
export function share(p: Claw, crew: HeroId[], grabs: Grabs): Shared {
  const got = prizes(p, grabs), all = groups(crew)
  let happy: HeroId[] = []
  got.forEach((_, n) => {
    const bag = got.slice(0, n + 1), can = all.filter((g) => give(bag, g)), most = can[0].length
    const stays = (g: HeroId[]): number => g.filter((id) => happy.includes(id)).length
    happy = can.filter((g) => g.length === most).reduce((a, b) => (stays(b) > stays(a) ? b : a))
  })
  const rest = give(got, happy)!
  const has = Object.fromEntries(crew.map((id) => [id, WISHES[id].map((kind) => {
    if (happy.includes(id)) return true
    const at = rest.indexOf(kind)
    if (at >= 0) rest.splice(at, 1)
    return at >= 0
  }) as [boolean, boolean]]))
  return { happy, has, rest }
}
export const clawValue = (p: Claw, crew: HeroId[], grabs: Grabs): number => share(p, crew, grabs).happy.length

/** All the coins there are by now, the spent ones included. */
export const coinsOf = (p: Claw, crew: HeroId[], grabs: Grabs): number => p.coins + (p.tips ? clawValue(p, crew, grabs) : 0)
export const canGrab = (p: Claw, crew: HeroId[], grabs: Grabs, pile: number): boolean => grabs.length < coinsOf(p, crew, grabs) && taken(grabs, pile) < p.piles[pile].length

/** The order does not matter, only how deep it digs in every pile. As many as possible, with as few coins as possible.
 *  It does not matter with tips either: every plush that is still missing makes at most one of them unhappy, so the coin is there in time. */
export function bestClaw(p: Claw, crew: HeroId[]): { value: number; grabs: Grabs } {
  const most = (happy: number): number => p.coins + (p.tips ? Math.max(0, happy - 1) : 0)
  const digs = p.piles.reduce<Grabs[]>((all, word, pile) => all.flatMap((g) => Array.from({ length: word.length + 1 }, (_, n) => [...g, ...Array<number>(n).fill(pile)]).filter((q) => q.length <= most(crew.length))), [[]])
  digs.sort((a, b) => a.length - b.length)
  const bags = digs.map((grabs) => ({ grabs, bag: prizes(p, grabs) }))
  for (const g of groups(crew)) {
    const dig = bags.find(({ grabs, bag }) => grabs.length <= most(g.length) && give(bag, g))
    if (dig) return { value: g.length, grabs: dig.grabs }
  }
  return { value: 0, grabs: [] }
}
