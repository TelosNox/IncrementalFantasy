// "gut" and "nervt" for the trial, together with every try so far. Texts are German on purpose, they go back to the developer.
import { board, type BoardId, type Crew } from './boards'

const KEY = 'incrementalfantasy.squelch.v1'
/** Longer than this was a break. */
const BREAK = 900

export const REASONS = ['verstehe ich nicht', 'nur Herumprobieren', 'zu schwer', 'zu leicht', 'zu lang', 'Bedienung', 'etwas anderes'] as const
export interface Try { board: BoardId; crew: Crew; value: number; stars: number; sec: number }
export interface Note { id: number; kind: 'gut' | 'nervt'; board: BoardId; crew: Crew; reason: string; text: string }
interface Saved { tries: Try[]; notes: Note[] }

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    return s?.tries && s.notes ? s : { tries: [], notes: [] }
  } catch {
    return { tries: [], notes: [] }
  }
}

class Diary {
  #saved = load()
  tries = $state<Try[]>(this.#saved.tries)
  notes = $state<Note[]>(this.#saved.notes)

  did(t: Try): void {
    this.tries.push(t)
    this.#save()
  }
  add(kind: Note['kind'], id: BoardId, crew: Crew): Note {
    this.notes.push({ id: Date.now(), kind, board: id, crew, reason: '', text: '' })
    this.#save()
    return this.notes.at(-1)!
  }
  update(id: number, change: Partial<Pick<Note, 'reason' | 'text'>>): void {
    const n = this.notes.find((q) => q.id === id)
    if (n) Object.assign(n, change)
    this.#save()
  }
  clear(): void {
    this.tries = []
    this.notes = []
    this.#save()
  }
  /** The most stars so far, or null if nobody has tried. */
  stars(id: BoardId, crew: Crew): number | null {
    const all = this.tries.filter((t) => t.board === id && t.crew === crew)
    return all.length ? Math.max(...all.map((t) => t.stars)) : null
  }
  /** Everything as text for the developer. */
  report(): string {
    const line = (n: Note) => `- ${n.kind.toUpperCase()}: ${board(n.board).puzzle.name}, ${n.crew} Figuren${n.reason ? `, ${n.reason}` : ''}${n.text ? `: ${n.text}` : ''}`
    const row = (t: Try) => `- ${board(t.board).puzzle.name}, ${t.crew} Figuren: ${t.stars} Sterne (${t.value})${t.sec < BREAK ? `, ${Math.round(t.sec)} s` : ''}`
    return ['Drei neue Spiele, Notizen', '', ...(this.notes.length ? this.notes.map(line) : ['keine Notizen']), '', 'Versuche:', ...(this.tries.length ? this.tries.map(row) : ['keine'])].join('\n')
  }
  #save(): void {
    try {
      localStorage.setItem(KEY, JSON.stringify({ tries: this.tries, notes: this.notes }))
    } catch {
      // Full or forbidden: the trial works without it.
    }
  }
}
export const diary = new Diary()
