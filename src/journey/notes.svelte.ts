// "gut" and "nervt": what the player thinks, together with what was going on. Texts are German on purpose, they go back to the developer.
import { clock } from './format'

const KEY = 'incrementalfantasy.journey.notes.v1'
const RECENT = 12
/** Longer than this was a break, not a decision. */
const BREAK = 120

export const REASONS = ['zu oft', 'zu lang', 'verstehe ich nicht', 'egal, was ich wähle', 'zu viel auf einmal', 'etwas anderes'] as const

/** Where the game stood when the button was pressed. */
export interface Scene {
  place: string
  run: number
  station: string
  clock: number
  tempo: string
  waiting: string
}
export interface Note extends Scene {
  id: number
  kind: 'gut' | 'nervt'
  reason: string
  text: string
  recent: string[]
}
interface Span { n: number; sum: number; max: number }

interface Saved { list: Note[]; spans: Record<string, Span> }

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    return s?.list && s.spans ? s : { list: [], spans: {} }
  } catch {
    return { list: [], spans: {} }
  }
}

class Notes {
  #saved = load()
  list = $state<Note[]>(this.#saved.list)
  /** How long decisions take and how often they come up. */
  spans = $state<Record<string, Span>>(this.#saved.spans)
  recent: string[] = []

  /** One decision: how long it took and what it was. */
  did(what: string, seconds: number, text: string): void {
    this.spans[what] ??= { n: 0, sum: 0, max: 0 }
    const s = this.spans[what]
    if (seconds < BREAK) {
      s.n++
      s.sum += seconds
      s.max = Math.max(s.max, seconds)
    }
    this.recent = [...this.recent.slice(1 - RECENT), text]
    this.#save()
  }

  add(kind: Note['kind'], scene: Scene): Note {
    this.list.push({ id: Date.now(), kind, reason: '', text: '', recent: [...this.recent], ...scene })
    this.#save()
    return this.list.at(-1)!
  }

  update(id: number, change: Partial<Pick<Note, 'reason' | 'text'>>): void {
    const n = this.list.find((q) => q.id === id)
    if (n) Object.assign(n, change)
    this.#save()
  }

  clear(): void {
    this.list = []
    this.spans = {}
    this.#save()
  }

  /** Everything as text for the developer. */
  report(now: string): string {
    const lines = this.list.map((n) =>
      [
        `- ${n.kind.toUpperCase()}${n.reason ? `: ${n.reason}` : ''}${n.text ? ` – „${n.text}“` : ''}`,
        `  ${clock(n.clock)} (${n.tempo}), Lauf ${n.run}, ${n.place}, Station ${n.station}, ${n.waiting}`,
        `  davor: ${n.recent.slice(-5).join(' → ') || '–'}`,
      ].join('\n'),
    )
    const spans = Object.entries(this.spans).map(([k, s]) => `- ${k}: ${s.n}-mal, im Schnitt ${(s.sum / Math.max(1, s.n)).toFixed(1)} s, höchstens ${s.max.toFixed(0)} s`)
    return [`# Journey, Rückmeldungen`, now, '', `## Notizen (${this.list.length})`, ...(lines.length ? lines : ['keine']), '', '## Entscheidungen', ...spans].join('\n')
  }

  #save(): void {
    localStorage.setItem(KEY, JSON.stringify({ list: this.list, spans: this.spans }))
  }
}

export const notes = new Notes()
