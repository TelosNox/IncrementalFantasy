// Reactive shell around the rules: clock, saves, what is selected, and everything that only the eye needs.
import { untrack } from 'svelte'
import { ITEMS, KIND_INFO, PLACES, RING, STATIONS, item, type HeroId, type ItemId, type StationId } from './content'
import type { Turn } from './duel'
import * as E from './engine'
import { num, spare, span } from './format'
import { notes } from './notes.svelte'
import { GUIDE, type GuideStep } from './guide'
import type { Puzzle } from './puzzles'

const SAVE_KEY = 'incrementalfantasy.journey.v1'
const saveKey = (tempo: E.TempoId) => `${SAVE_KEY}.${tempo}`
/** Longest gap that is played on at once when the tab comes back, in the fast tempo. */
const GAP = 120

const freshSeed = () => 1 + Math.floor(Math.random() * 4)

export interface Bubble { id: number; text: string; color: string }
/** Something to find: where it lies, and whether it helps. */
export interface Thing {
  id: ItemId
  place: number
  /** For good, until the Meteor, next journey, left lying there, a quest that can be done, one that cannot yet, or nobody knows. */
  state: 'kept' | 'here' | 'ahead' | 'there' | 'ready' | 'quest' | 'hidden'
  quest?: E.Quest
}
/** Goods on their way from one station to the next. */
export interface Flight { id: number; from: StationId; to: StationId }

class JourneyStore {
  tempo = $state<E.TempoId>((localStorage.getItem(`${SAVE_KEY}.tempo`) as E.TempoId | null) ?? 'fast')
  g = $state<E.Game>(null as unknown as E.Game)
  /** Station shown in the workshop. */
  open = $state<StationId>('raid')
  /** Finished round, while its little scene plays. */
  result = $state<E.Result | null>(null)
  /** Hours the way under the mouse would take. */
  ghost = $state(0)
  /** Where the next journey would end with the option under the mouse. */
  peek = $state<number | null>(null)
  /** What that would change, in a few words. */
  hint = $state('')
  /** Place in the details of the map. Without one it is always the place where the next journey ends. */
  focus = $state<number | null>(null)
  /** For a moment, when something else has sent you there. */
  flash = $state(false)
  /** The group stands still, to have a look around in peace. */
  paused = $state(false)
  /** Somebody picked for a swap, from the train or from home. */
  held = $state<HeroId | null>(null)
  bubbles = $state<Bubble[]>([])
  flights = $state<Flight[]>([])
  /** Counts up with every delivery of crates, so the tile can blink. */
  bumps = $state(E.perStation(() => 0))
  /** Seconds since the current scene began, for the paintings. */
  sceneAt = $state(0)

  /** A plain copy for the previews: changes only when something about the next journey changes, not with every tick. */
  flat = $derived.by((): E.Game => {
    const g = this.g
    void [g.runs, g.top, g.dejavu, g.reunions, g.rescues, g.plan, g.scene, g.tempo, g.seed, ...g.team, ...g.kept, ...Object.entries(g.pins).flat(), ...Object.values(g.levels), ...Object.values(g.ever), ...g.auto, ...Object.entries(g.posts).flat()]
    return untrack(() => $state.snapshot(g) as E.Game)
  })

  /** The next journey as planned, and both kinds of it. */
  next = $derived(E.look(this.flat))
  push = $derived(this.g.plan === 'push' ? this.next : E.look(this.flat, { plan: 'push' }))
  farm = $derived(this.g.plan === 'farm' ? this.next : E.look(this.flat, { plan: 'farm' }))
  /** What stops the group even on a push. In the very first journey only what did. */
  wall = $derived(this.g.runs === 0 ? this.g.run.stop : this.push.stop)
  wallName = $derived.by(() => {
    if (!this.wall) return ''
    const step = E.roadOf(this.g)[this.wall.step]
    if (step.type === 'leg' || !E.isNew(this.g, step.i)) return step.ways[this.g.runs === 0 ? this.g.run.ways[step.i] : this.push.ways[step.i]].name
    return step.type === 'fork' ? 'a fork nobody has seen' : 'whoever lives there'
  })
  /** Side quests still to be done. */
  quests = $derived(this.g.runs ? E.questsFor(this.flat) : [])
  /** The best swap, if it gets the group further. Whoever stays at home is counted in, so it never goes round in circles. */
  trade = $derived(this.g.runs > 1 && this.push.stop ? (E.tradesFor(this.flat).filter((t) => t.steps > 0).sort((a, b) => b.gain - a.gain)[0] ?? null) : null)
  /** A side quest that would work by now. It pays from then on, so it counts even if it costs the rest of a journey. */
  fetch = $derived(this.push.stop ? (this.quests.filter((q) => q.ready && this.g.pins[q.place] !== q.way && (q.steps > 0 || q.saves >= 0.01)).sort((a, b) => b.gain - a.gain)[0] ?? null) : null)
  /** Everything there is to find. */
  things = $derived(ITEMS.map(({ id }): Thing => {
    const step = E.worldOf(this.g.seed, this.g.tempo).find((s) => s.ways.some((w) => w.find === id))!
    const { place } = step
    const quest = this.quests.find((q) => q.id === id)
    const ahead = this.next.steps > step.i && step.ways[this.next.ways[step.i]].find === id
    const state = this.g.kept.includes(id) ? 'kept' : this.g.run.items.includes(id) ? 'here' : this.g.top <= place * E.PER_PLACE ? 'hidden' : ahead ? 'ahead' : quest ? (quest.ready ? 'ready' : 'quest') : 'there'
    return { id, place, state, quest }
  }))
  /** Open stations that get the group past the wall, with the levels it takes, the shortest way first. */
  past = $derived.by((): [StationId, number][] => {
    if (!this.wall || !this.g.runs) return []
    return RING.filter((s) => E.isOpen(this.flat, s)).map((s): [StationId, number] => [s, E.levelsPast(this.flat, s, this.wall!.step) ?? 0]).filter(([, n]) => n).sort((a, b) => a[1] - b[1])
  })

  /** Stations whose first round has been explained, and the line the others are at. */
  guided = $state<StationId[]>(JSON.parse(localStorage.getItem(`${SAVE_KEY}.guided`) ?? '[]'))
  line = $state(0)
  guide = $derived<GuideStep | null>(this.guided.includes(this.open) ? null : GUIDE[this.open][this.line])

  #last = 0
  #id = 0
  #waitSince = 0
  #touched: Partial<Record<StationId, number>> = {}

  constructor() {
    this.g = this.#load(this.tempo)
    const open = localStorage.getItem(`${SAVE_KEY}.open`) as StationId | null
    if (open && open in STATIONS && E.isOpen(this.g, open)) this.open = open
  }

  /** The save of a tempo. In the real tempo the time away is saved up and played on faster. */
  #load(tempo: E.TempoId): E.Game {
    const saved = localStorage.getItem(saveKey(tempo))
    // The theater used to be another game: explain it again.
    if (saved?.includes('"script":')) this.guided = this.guided.filter((s) => s !== 'stage')
    const g = E.deserialize(saved)
    if (!g) return E.newGame(freshSeed(), tempo)
    const at = Number(localStorage.getItem(`${saveKey(tempo)}.at`))
    if (tempo === 'real' && at) E.away(g, (Date.now() - at) / 1000)
    return g
  }

  start(): () => void {
    this.#last = Date.now()
    this.sceneAt = performance.now()
    const timer = setInterval(() => this.#tick(), 50)
    const saver = setInterval(() => this.save(), 5000)
    const save = () => this.save()
    window.addEventListener('pagehide', save)
    return () => {
      clearInterval(timer)
      clearInterval(saver)
      window.removeEventListener('pagehide', save)
      save()
    }
  }

  /** Shows another station. */
  show(s: StationId): void {
    if (s !== this.open) this.line = 0
    this.open = s
    this.result = null
  }

  /** The next line of the explanation, or the end of it. */
  go(): void {
    if (!this.guide) return
    const p = this.g.puzzles[this.open]
    const lines = GUIDE[this.open]
    do this.line++
    while (p && lines[this.line]?.goal?.(p))
    if (this.line < lines.length) return
    this.line = 0
    this.guided = [...this.guided, this.open]
    localStorage.setItem(`${SAVE_KEY}.guided`, JSON.stringify(this.guided))
  }

  /** Explains the open station once more. */
  explain(): void {
    this.line = 0
    this.guided = this.guided.filter((s) => s !== this.open)
  }

  // --- Decisions, each one is timed and noted -------------------------------

  choose(way: number): void {
    const step = E.currentStep(this.g)
    if (!step || !E.choose(this.g, way)) return
    this.ghost = 0
    notes.did('fork', this.g.clock - this.#waitSince, `${step.ways[way].route}: ${step.ways[way].name} (${span(this.g.run.cost / this.g.run.budget)})`)
    this.save()
  }

  attack(a: number): void {
    const step = E.currentStep(this.g)
    const before = this.#waitSince
    if (!step || !E.attack(this.g, a, this.#event)) return
    const boss = PLACES[step.place].boss
    this.ghost = 0
    if (a === boss.right) this.#say('That works!', '#86f0ac')
    notes.did('boss', this.g.clock - before, `${boss.name}: ${boss.attacks[a]}${a === boss.right ? '' : ' (falsch)'}`)
    this.#waitSince = this.g.clock
    this.save()
  }

  closeScene(): void {
    const scene = this.g.scene
    if (!scene) return
    notes.did(`scene ${scene}`, (performance.now() - this.sceneAt) / 1000, `Szene ${scene}`)
    E.closeScene(this.g)
    this.save()
  }

  /** Lays out the next puzzle; not possible while something is being drawn. */
  prepare(s: StationId): void {
    if (!['locked', 'known', 'steady'].includes(E.deskOf(this.g, s))) E.puzzleOf(this.g, s)
  }

  /** First move in a puzzle: from here on the thinking time counts. */
  touch(s: StationId): void {
    this.#touched[s] ??= this.g.clock
  }

  /** Changes something in the puzzle that lies on the table. */
  move<T extends StationId>(s: T, change: (p: Extract<Puzzle, { type: T }>) => void): void {
    const p = this.g.puzzles[s]
    if (p?.type !== s) return
    this.touch(s)
    change(p as Extract<Puzzle, { type: T }>)
    if (s === this.open && (this.guide?.move || this.guide?.goal?.(p))) this.go()
  }

  /** One line in the theater. */
  speak(choice: number | null): Turn | null {
    this.touch('stage')
    const t = E.speak(this.g, choice)
    if (t) this.save()
    return t
  }

  play(s: StationId): void {
    const r = E.play(this.g, s)
    if (!r) return
    const from = this.#touched[s]
    delete this.#touched[s]
    this.result = r
    this.#fly(s)
    notes.did(s, from === undefined ? 0 : this.g.clock - from, `${STATIONS[s].name} Stufe ${r.level}, ${r.stars} Sterne`)
    this.save()
  }

  setPlan(plan: E.Plan): void {
    if (plan === this.g.plan) return
    E.setPlan(this.g, plan)
    notes.did('plan', 0, plan === 'farm' ? 'Farmen' : 'Push')
    this.save()
  }

  /** Shows a place on the map. */
  lookAt(place: number): void {
    this.focus = place
    this.flash = true
    setTimeout(() => (this.flash = false), 1000)
  }

  /** Insists on a route from the next journey on, or leaves it to the plan again. */
  pin(place: number, way: number | null): void {
    if (E.pin(this.g, place, way)) notes.did('route', 0, way === null ? `${PLACES[place].name}: wieder nach Plan` : `${PLACES[place].name}: fest ${E.roadOf(this.g)[place * E.PER_PLACE].ways[way].route}`)
    this.save()
  }

  swap(home: HeroId, out: HeroId): void {
    const team = this.g.team.map((h) => (h === out ? home : h))
    if (E.setTeam(this.g, team)) notes.did('team', 0, `Gruppe ${team.join(', ')}`)
    this.save()
  }

  reunite(): void {
    const gain = E.gainOf(this.g).all
    if (!E.reunite(this.g)) return
    this.result = null
    this.held = null
    this.#touched = {}
    this.sceneAt = performance.now()
    notes.did('reunion', 0, `Klassentreffen, +${gain} Déjà vu`)
    this.save()
  }

  remember(posts: E.Posts, auto: StationId[]): void {
    if (!E.remember(this.g, { posts: { ...posts }, auto: [...auto] })) return
    notes.did('remember', (performance.now() - this.sceneAt) / 1000, `${(Object.entries(posts) as [StationId, HeroId][]).map(([s, h]) => `${h} auf Posten ${STATIONS[s].name}`).join(', ')}${auto.length ? `; läuft von selbst: ${auto.map((s) => STATIONS[s].name).join(', ')}` : ''}`)
    this.save()
  }

  // --- Saves ----------------------------------------------------------------

  save(): void {
    localStorage.setItem(saveKey(this.g.tempo), E.serialize($state.snapshot(this.g) as E.Game))
    localStorage.setItem(`${saveKey(this.g.tempo)}.at`, String(Date.now()))
    localStorage.setItem(`${SAVE_KEY}.tempo`, this.g.tempo)
    localStorage.setItem(`${SAVE_KEY}.open`, this.open)
  }

  /** Puts another game on the table. */
  put(g: E.Game): void {
    this.save()
    this.g = g
    this.tempo = g.tempo
    this.result = null
    this.held = null
    this.focus = null
    this.paused = false
    this.bubbles = []
    this.flights = []
    this.open = 'raid'
    this.#touched = {}
    this.sceneAt = performance.now()
    this.save()
  }

  switchTempo(tempo: E.TempoId): void {
    if (tempo !== this.g.tempo) this.put(this.#load(tempo))
  }

  restart(tempo: E.TempoId): void {
    this.put(E.newGame(freshSeed(), tempo))
  }

  // --- Clock ----------------------------------------------------------------

  #tick(): void {
    const now = Date.now()
    const gap = (now - this.#last) / 1000
    this.#last = now
    if (gap <= 0 || this.paused) return
    if (gap > 5 && this.g.tempo === 'real') E.away(this.g, gap)
    else this.#advance(Math.min(gap, GAP))
  }

  #advance(dt: number): void {
    const phase = this.g.run.phase
    const scene = this.g.scene
    E.advance(this.g, dt, this.#event)
    if (this.g.run.phase === 'choose' && phase !== 'choose') {
      this.#waitSince = this.g.clock
    }
    if (this.g.scene && this.g.scene !== scene) {
      this.sceneAt = performance.now()
      this.save()
    }
  }

  #event = (e: E.GameEvent): void => {
    if (e.type === 'paid') {
      // Known steps rush by; only what takes a while gets a number.
      if (e.hours > this.g.run.budget * 0.04) this.#say(`−${span(e.hours / this.g.run.budget)}`, '#ffd9a0')
    } else if (e.type === 'found') {
      const it = item(e.item)
      if (e.first || this.g.same < 3) this.#say(`${it.name}: ${KIND_INFO[it.kind].name} ÷${it.cut}${it.stays ? ' for good' : ''}`, '#86f0ac')
    } else if (e.type === 'crates') this.bumps[e.station]++
    else if (e.type === 'skip') this.#say(`${e.places} ${e.places === 1 ? 'place' : 'places'} skipped, +${num(e.crates)}`, '#86f0ac')
    else if (e.type === 'ouch' && e.hours) this.#say(`−${span(e.hours / this.g.run.budget)}`, '#ff6f55')
    else if (e.type === 'open') {
      // The workshop stays where it is: only a click changes it.
      this.#say(`${STATIONS[e.station].name} opens!`, '#ffd15c')
    } else if (e.type === 'auto') {
      if (e.known) this.bumps[e.station]++
      else this.#fly(e.station)
    }
    else if (e.type === 'parcel') {
      this.#say(`The bar is back: +${num(e.crates)}`, '#ffd15c')
      this.bumps.bar++
    } else if (e.type === 'arrive' && e.saved) this.#say(this.g.rescues ? `Saved her again! ${this.g.rescues + 1}×` : '', '#ff8fc7')
    else if (e.type === 'arrive' && this.g.lost) this.#say(`Too late: ${spare(e.share)} left`, '#ff6f55')
  }

  #say(text: string, color: string): void {
    if (!text) return
    const id = ++this.#id
    this.bubbles = [...this.bubbles.slice(-3), { id, text, color }]
    setTimeout(() => (this.bubbles = this.bubbles.filter((b) => b.id !== id)), 1600)
  }

  #fly(from: StationId): void {
    const id = ++this.#id
    this.flights = [...this.flights.slice(-5), { id, from, to: E.customer(from) }]
    setTimeout(() => (this.flights = this.flights.filter((f) => f.id !== id)), 1100)
  }
}

export const store = new JourneyStore()
