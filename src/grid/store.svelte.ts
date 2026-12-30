// Reactive shell around the rules: clock, saves, and everything that only the eye needs.
import { BIRDS, CHAPTERS, CHAPTER_IDS, ITEMS, TRIALS, node, trialsOf, type ChapterId, type ItemId, type NodeId, type TrialId } from './content'
import * as E from './engine'
import { GAMES, HEART, MAP, type GuideStep } from './guide'
import type { Answer, HeroId, Puzzle } from './puzzles'

/** Every chapter has a save of its own. */
const KEYS: Record<ChapterId, string> = { 1: 'incrementalfantasy.grid.v1', 2: 'incrementalfantasy.grid.v1.land', 3: 'incrementalfantasy.grid.v1.shore' }
const NOW = 'incrementalfantasy.grid.chapter'
const GUIDED = 'incrementalfantasy.grid.guided'
/** Something that is explained once. */
type Lesson = Puzzle['type'] | 'heart'
const kinds = (all: NodeId[]): Lesson[] => all.flatMap((id) => node(id).puzzle?.type ?? [])
/** What nobody has to explain any more: whatever was explained, and whatever somebody has done in any chapter. */
function known(): Lesson[] {
  const all = CHAPTER_IDS.flatMap((q) => load(q) ?? [])
  const done = all.flatMap((g) => kinds(CHAPTERS[g.chapter].all.filter((id) => g.done[id])))
  return [...new Set([...(JSON.parse(localStorage.getItem(GUIDED) ?? '[]') as Lesson[]), ...done, ...(all.some((g) => g.spent) ? ['heart' as const] : [])])]
}
const load = (id: ChapterId): E.Game | null => E.deserialize(localStorage.getItem(KEYS[id]))
/** The other chapters as they were left. */
const others = (id: ChapterId): E.Game[] => CHAPTER_IDS.filter((q) => q !== id).flatMap((q) => load(q) ?? [])
/** A chapter with everything the others have to give. */
function enter(id: ChapterId, g = load(id) ?? E.newGame(id)): E.Game {
  if (!g.trial) E.bring(g, others(id))
  return g
}
/** A chapter opens with the first way out of the one before it. */
const opened = (): ChapterId[] => CHAPTER_IDS.filter((id) => {
  const before = load((id - 1) as ChapterId)
  return id === 1 || !!before?.ended || !!before?.aside?.ended || !!load(id)
})
export interface Bubble { id: number; x: number; y: number; text: string; color: string }

/** Hours, short. */
export const h = (n: number): string => (n > 0 && n < 1 ? '<1 h' : `${Math.ceil(n - 1e-6)} h`)
export const bills = (n: number): string => Math.floor(n).toLocaleString('en-US')

const NO_A: ItemId[] = ['planks', 'ore', 'boots', ...BIRDS]
/** One of these things, in words. */
export const anyOf = (items: ItemId[]): string => items.map((id) => (NO_A.includes(id) || ITEMS[id].name.startsWith('A ') ? '' : 'a ') + (BIRDS.includes(id) ? ITEMS[id].name : ITEMS[id].name.toLowerCase())).join(' or ')
/** What is missing, in words. */
export const lacks = (l: E.Lack): string => (l.closed ? 'nothing that costs Bills in this challenge' : l.needs ? `you need ${anyOf(l.needs)}` : l.bills > 0 ? `${bills(Math.ceil(l.bills))} Bills short` : `${h(l.hours)} short`)

class GridStore {
  g = $state<E.Game>(enter(opened().find((id) => String(id) === localStorage.getItem(NOW)) ?? 1))
  chapter = $derived(CHAPTERS[this.g.chapter])
  /** Where somebody can go. */
  chapters = $state(opened())
  /** Open, but nobody has been there yet. */
  fresh = $state(opened().find((id) => id > 1 && !load(id)) ?? null)
  /** Challenges this chapter has opened in the ones before it, and nobody has won so far. */
  waiting = $derived(this.g.ended ? others(this.g.chapter).filter((o) => o.ended && o.chapter < this.g.chapter).flatMap((o) => {
    E.bring(o, [this.g, ...others(o.chapter).filter((q) => q.chapter !== this.g.chapter)])
    return trialsOf(o.chapter).filter((id) => E.isOpen(o, id) && !o.trials[id])
  }) : [])
  tab = $state<'way' | 'heart' | 'record'>('way')
  /** The plan while it is being changed on the map. */
  draft = $state<NodeId[] | null>(null)
  /** What the last click on the map could not do. */
  hint = $state('')
  /** The plan as it is on the screen, kept or not. */
  plan = $derived(this.draft ?? E.planned(this.g))
  forecast = $derived(E.forecast(this.g, this.plan))
  bubbles = $state<Bubble[]>([])
  /** The place under the pointer, on the map or in the list. */
  hover = $state<NodeId | null>(null)
  /** Time only passes on the way, so nobody is torn away from what they want to learn. */
  still = $derived(this.tab !== 'way' && (!!this.g.run.to || !E.atStart(this.g) || !!E.coming(this.g)))
  guided = $state<Lesson[]>(known())
  /** Which line of which explanation it is. */
  #line = $state<{ of: Lesson | null; n: number }>({ of: null, n: 0 })
  #at(what: Lesson): number {
    return this.#line.of === what ? this.#line.n : 0
  }
  /** What somebody has just done without help. Only that is worth a cheer: whatever runs by itself does so quietly. */
  #solved = $state<NodeId | null>(null)
  cheers = $derived(this.tab === 'way' && !this.g.scene && ['work', 'show'].includes(this.g.run.phase) && this.#solved === (this.g.run.to ?? this.g.run.at))
  /** What the group stands in front of. */
  task = $derived(this.g.run.phase === 'play' ? (node(this.g.run.to!).puzzle?.type ?? null) : null)
  /** What is explained in a task right now. */
  step = $derived<GuideStep | null>(this.task && !this.guided.includes(this.task) ? GAMES[this.task][this.#at(this.task)] : null)
  /** As in 2 of 4. */
  count = $derived(this.task ? `${this.#at(this.task) + 1}/${GAMES[this.task].length}` : '')
  /** The same for learning by heart. */
  lesson = $derived<GuideStep | null>(this.g.reunions && !this.g.trial && !this.guided.includes('heart') ? HEART[this.#at('heart')] : null)
  lessons = $derived(`${this.#at('heart') + 1}/${HEART.length}`)
  /** What is explained on the map. Only on the first two runs, and only where it comes up. */
  tip = $derived.by((): GuideStep | null => {
    const { run, runs, chapter, reunions } = this.g
    if (chapter > 1 || reunions || runs > 1 || run.phase !== 'choose') return null
    if (runs) return E.atStart(this.g) ? MAP.again : null
    return E.atStart(this.g) ? MAP.go : E.stuck(this.g) ? MAP.stuck : run.path.length === 1 ? MAP.level : null
  })
  #id = 0
  #saved = 0

  options = $derived(E.options(this.g))
  coming = $derived(E.coming(this.g))
  lack = $derived(E.lack(this.g))
  surprise = $derived(this.g.run.phase === 'choose' ? E.surprise(this.g) : null)
  level = $derived(E.level(this.g))
  free = $derived(E.free(this.g))
  /** Lessons that can be paid right now. */
  payable = $derived([...E.lessons(this.g).filter((w) => E.lessonPrice(this.g, w)! <= this.free), ...(E.canBuyStep(this.g) && E.stepPrice(this.g) <= this.free ? ['step'] : [])])
  /** A stop without a place: the ways it could go. */
  asks = $derived(!this.draft && E.stopsLeft(this.g) > 0 ? E.nextStops(this.g) : [])

  tick(dt: number): void {
    if (this.tab !== 'way') return
    E.advance(this.g, Math.min(dt, 1), (e) => this.#on(e))
    if (this.#solved && !['work', 'show'].includes(this.g.run.phase)) this.#solved = null
    if (this.g.clock - this.#saved > 3) this.save()
  }
  #on(e: E.GameEvent): void {
    if (e.type === 'fall') return
    if (e.type === 'level') return this.#bubble(node(this.g.run.at).x, node(this.g.run.at).y - 24, `Level ${e.n}!`, '#86f0ac')
    const { x, y } = node(e.at)
    this.#bubble(x, y, e.type === 'bills' ? `+${e.n}` : e.text, e.type === 'bills' ? '#ffd15c' : '#86f0ac')
  }
  #bubble(x: number, y: number, text: string, color: string): void {
    const id = this.#id++
    const above = this.bubbles.filter((b) => b.x === x && b.y - y < 1).length
    this.bubbles.push({ id, x, y: y - above * 20, text, color })
    setTimeout(() => (this.bubbles = this.bubbles.filter((b) => b.id !== id)), 1700)
  }

  /** The next line, or the end of it. */
  explain(what: Lesson): void {
    const all = what === 'heart' ? HEART : GAMES[what]
    const n = this.#at(what) + 1
    if (n < all.length) this.#line = { of: what, n }
    else this.#know(what)
  }
  #know(what: Lesson): void {
    this.#line = { of: null, n: 0 }
    if (this.guided.includes(what)) return
    this.guided = [...this.guided, what]
    localStorage.setItem(GUIDED, JSON.stringify(this.guided))
  }
  /** Once more from the first line. */
  repeat(what: Lesson): void {
    this.guided = this.guided.filter((q) => q !== what)
    this.#line = { of: null, n: 0 }
  }

  /** Clicked on the map. */
  click(id: NodeId): void {
    if (this.tab === 'heart' && this.asks.includes(id)) return this.addStop(id)
    this.tab = 'way'
    this.go(id)
  }
  go(id: NodeId): void {
    if (!E.go(this.g, id)) return
    this.tab = 'way'
    this.save()
  }
  solve(answer: Answer): void {
    if (this.task) this.#know(this.task)
    const id = this.g.run.to
    if (E.solve(this.g, answer) !== null) this.#solved = id
    this.save()
  }
  /** Enough cheering. */
  hurry(): void {
    if (this.cheers) this.g.run.sec = 0
  }
  learn(what: E.Lesson): void {
    E.learn(this.g, what)
    this.save()
  }
  again(id: NodeId): void {
    E.toggleAgain(this.g, id)
    this.save()
  }
  closeScene(): void {
    const was = this.g.scene
    if (was === 'won' || was === 'lost') return this.leave()
    E.closeScene(this.g)
    if (was === 'end' || was === 'miles') this.tab = 'record'
    else if (this.g.reunions && !this.g.trial && (this.payable.length || this.asks.length) && E.atStart(this.g)) this.tab = 'heart'
    this.save()
    if (was === 'end') this.#look()
  }
  /** Off into a challenge. The city stands still until somebody comes back. */
  dare(id: TrialId, crew?: HeroId[]): void {
    const g = E.startTrial(this.g, id, crew)
    if (!g) return
    this.put(g)
  }
  /** Back to the city, done or not. */
  leave(): void {
    if (!this.g.trial) return
    this.put(E.leaveTrial(this.g))
    this.tab = 'record'
  }
  giveUp(): void {
    E.giveUp(this.g)
  }

  // The plan, drawn on the map.
  startDraft(): void {
    this.draft = [...E.planned(this.g)]
  }
  buyStep(): void {
    E.buyStep(this.g)
    this.save()
  }
  /** Says where the next stop is. */
  addStop(id: NodeId): void {
    E.addStop(this.g, id)
    this.save()
  }
  /** Back to the city: the clock goes on. */
  goOn(): void {
    this.dropDraft()
    this.tab = 'way'
  }
  dropDraft(): void {
    this.draft = null
    this.hint = ''
  }
  draw(id: NodeId): void {
    if (!this.draft) return
    this.hint = ''
    const at = this.draft.indexOf(id)
    if (at >= 0) {
      this.draft = this.draft.slice(0, at + (at < this.draft.length - 1 ? 1 : 0))
      return
    }
    const to = E.through(this.g, this.draft, id)
    if (!to) return
    const all = E.stepsOf(this.g)
    if (to.stop > all) {
      this.hint = `${node(id).name} would be stop ${to.stop}. The group walks ${all} by itself.`
      return
    }
    this.draft = to.way
    if (to.lost.length) this.hint = `No room any more for ${to.lost.map((q) => node(q).name).join(', ')}.`
  }
  /** Leads the draft through a place, or ends it there. */
  canDraw(id: NodeId): boolean {
    if (!this.draft) return false
    return this.draft.includes(id) || (E.through(this.g, this.draft, id)?.stop ?? Infinity) <= E.stepsOf(this.g)
  }
  keepDraft(): void {
    if (this.draft) E.setPlan(this.g, this.draft)
    this.dropDraft()
    this.save()
  }

  #look(): void {
    this.chapters = opened()
    this.fresh = this.chapters.find((id) => id > 1 && !load(id)) ?? null
  }
  /** Off to another chapter. This one stands still until somebody comes back. */
  visit(id: ChapterId): void {
    if (this.g.trial || id === this.g.chapter) return
    this.save()
    localStorage.setItem(NOW, String(id))
    this.put(enter(id))
    this.#look()
    if (this.g.ended && !this.g.scene) this.tab = 'record'
  }
  /** Everything in this chapter from the start. The others stay as they are. */
  restart(g: E.Game): void {
    // Whoever starts over gets it all explained once more, but nothing the chapters before have explained.
    const before = CHAPTER_IDS.filter((id) => id < g.chapter).flatMap((id) => kinds(CHAPTERS[id].all))
    this.guided = g.chapter === 1 ? [] : this.guided.filter((q) => before.includes(q) || q === 'heart')
    localStorage.setItem(GUIDED, JSON.stringify(this.guided))
    this.put(enter(g.chapter, g))
  }
  put(g: E.Game): void {
    this.g = g
    this.#line = { of: null, n: 0 }
    this.dropDraft()
    this.tab = 'way'
    this.save()
  }
  save(): void {
    this.#saved = this.g.clock
    localStorage.setItem(KEYS[this.g.chapter], E.serialize(this.g))
  }
}
export const store = new GridStore()
