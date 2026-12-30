// What the trial remembers in this browser: the best stars on every board with every group, and which games are explained already.
import type { GuideStep } from '../grid/guide'
import { board, type BoardId, type Crew } from './boards'
import { GAMES } from './guide'
import type { Puzzle } from './puzzles'

const [BEST, GUIDED] = ['incrementalfantasy.shore.best', 'incrementalfantasy.shore.guided']
type Kind = Puzzle['type']
function load<T>(key: string, none: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? 'null') as T | null) ?? none
  } catch {
    return none
  }
}
function save(key: string, what: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(what))
  } catch {
    // Full or forbidden: the trial works without it.
  }
}

const slot = (id: BoardId, crew: Crew): string => `${id}${board(id).edition ?? ''} ${crew}`

class Trial {
  #best = $state<Record<string, number>>(load(BEST, {}))
  #guided = $state<Kind[]>(load(GUIDED, []))
  #at = $state(0)
  /** What is on the table. */
  kind = $state<Kind>('fire')

  /** The most stars so far, or null if nobody has tried. */
  stars(id: BoardId, crew: Crew): number | null {
    return this.#best[slot(id, crew)] ?? null
  }
  did(id: BoardId, crew: Crew, stars: number): void {
    this.#best[slot(id, crew)] = Math.max(stars, this.stars(id, crew) ?? 0)
    save(BEST, this.#best)
  }

  step = $derived<GuideStep | null>(this.#guided.includes(this.kind) ? null : (GAMES[this.kind][this.#at] ?? null))
  count = $derived(`${this.#at + 1}/${GAMES[this.kind].length}`)
  show(kind: Kind): void {
    if (kind === this.kind) return
    this.kind = kind
    this.#at = 0
  }
  next(): void {
    if (++this.#at < GAMES[this.kind].length) return
    this.#at = 0
    if (!this.#guided.includes(this.kind)) this.#guided.push(this.kind)
    save(GUIDED, this.#guided)
  }
  again(): void {
    this.#at = 0
    this.#guided = this.#guided.filter((k) => k !== this.kind)
  }
}
export const trial = new Trial()
