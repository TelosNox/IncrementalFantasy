// Four places in every fight: strike, block, wind up, talk. What happens if one of them changes a little, or somebody else takes it?
// Run from the project folder: node docs/spec/assets/sim/kapitel3/boss_roles.mjs [seed] [seconds]
import { runnerImport } from 'vite'
import { random } from './random.mjs'
const { module: G } = await runnerImport('./src/grid/puzzles.ts')
const ROLES = ['strike', 'block', 'wind', 'talk'], WHO = { strike: 'claude', block: 'barrel', wind: 'tofa', talk: 'airis' }
const BASE = { strike: 4, steel: 0, spikes: true, wind: 2, stack: 1, block: 1, dazed: 1, talk: 2, pause: 0 }
const KITS = {
  'as it is': {},
  'wind up ×1.5': { wind: 1.5 },
  'wind up ×3': { wind: 3 },
  'wind up ×3, then 2 rounds of rest': { wind: 3, windRest: 2 },
  'strike 3, goes through steel': { strike: 3, steel: 1 },
  'strike 3, no spikes': { strike: 3, spikes: false },
  'strike 5, then 1 round of rest': { strike: 5, strikeRest: 1 },
  'strike 6, then 1 round of rest': { strike: 6, strikeRest: 1 },
  'a stopped slam: open for 2 rounds': { dazed: 2 },
  'block 2': { block: 2 },
  'talk 3 rounds, then 3 of rest': { talk: 3, pause: 3 },
  'talk 3 rounds, then 4 of rest': { talk: 3, pause: 4 },
  'talk 1 round': { talk: 1 },
  // The fourth chapter: somebody else strikes, and somebody else talks.
  'strike 4, no spikes': { spikes: false },
  'strike 4, half through steel': { steel: 0.5 },
  'spear over spikes + talk 3, rest 3': { spikes: false, talk: 3, pause: 3 },
  'spear 3 through steel + talk 3, rest 3': { strike: 3, steel: 1, talk: 3, pause: 3 },
  'spear 4, half through steel + talk 3, rest 3': { steel: 0.5, talk: 3, pause: 3 },
  // The end: everybody as they are by then.
  'open for 2 rounds + talk 3, rest 3': { dazed: 2, talk: 3, pause: 3 },
  '×1.5 + talk 3, rest 3': { wind: 1.5, talk: 3, pause: 3 },
}
const begin = (p) => ({ hp: p.hp, round: 0, hits: 0, wound: false, open: 0, rest: {} })
const can = (f, id) => (f.rest[id] ?? 0) <= f.round
function round(p, k, f, id) {
  const plain = f.open ? 'open' : p.moves[f.round % p.moves.length]
  const move = id === 'talk' && plain !== 'slam' ? 'open' : plain
  let { hp, hits, wound } = f
  if (id === 'strike') { hp -= (move === 'front' ? k.steel : 1) * k.strike * (wound ? k.wind : 1); wound = false; if (move === 'spikes' && k.spikes) hits++ }
  if (id === 'block') hp -= k.block
  if (id === 'wind') wound = true
  if (move === 'slam' && id !== 'block' && hp > 0) hits++
  const pause = Math.max(move === 'yawn' && id !== 'talk' ? G.SLEEP : 0, id === 'talk' ? k.pause : id === 'strike' ? (k.strikeRest ?? 0) : id === 'wind' ? (k.windRest ?? 0) : 0)
  const open = id === 'talk' && plain !== 'slam' ? k.talk - 1 : id === 'block' && move === 'slam' ? k.dazed : Math.max(0, f.open - 1)
  return { hp, hits, wound, open, round: f.round + 1, rest: pause ? { ...f.rest, [id]: f.round + 1 + pause } : f.rest }
}
const time = (f) => f.round + G.HIT * f.hits
function best(p, k, crew = ROLES) {
  let top = { value: 99, answer: [] }, states = [{ f: begin(p), answer: [] }]
  for (let r = 0; r < 16 && r < top.value && states.length; r++) {
    const next = new Map()
    for (const { f, answer } of states) for (const id of crew) {
      if (!can(f, id)) continue
      const q = round(p, k, f, id), all = [...answer, id]
      if (q.hp <= 0) { if (time(q) < top.value) top = { value: time(q), answer: all }; continue }
      if (time(q) >= top.value) continue
      const key = `${q.hp} ${q.wound} ${q.open} ${ROLES.map((x) => Math.max(0, (q.rest[x] ?? 0) - q.round))}`
      const had = next.get(key)
      if (!had || had.f.hits > q.hits) next.set(key, { f: q, answer: all })
    }
    states = [...next.values()]
  }
  return top
}
function again(p, k, answer) {
  let f = begin(p)
  for (const id of answer) if (f.hp > 0 && can(f, id)) f = round(p, k, f, id)
  return f.hp > 0 ? 99 : time(f)
}
const rnd = random(Number(process.argv[2] ?? 1)), pick = (l) => l[Math.floor(rnd() * l.length)], until = Date.now() + Number(process.argv[3] ?? 25) * 1000
const st = Object.fromEntries(Object.keys(KITS).map((k) => [k, { sum: 0, old: 0, need: [0, 0, 0, 0], used: [0, 0, 0, 0] }]))
let n = 0
while (Date.now() < until) {
  const p = { type: 'boss', name: '', art: '', hp: 18 + Math.floor(rnd() * 12), limit: 16, goals: [0, 0, 0], moves: Array.from({ length: 4 + Math.floor(rnd() * 3) }, () => pick(['slam', 'slam', 'front', 'front', 'spikes', 'spikes', 'open', 'yawn'])) }
  const now = best(p, BASE)
  if (now.value > 14) continue
  if (n < 40) { const real = G.bestOf(p, { crew: Object.values(WHO), marbles: [], opener: false }).value; if (real !== now.value) throw new Error(`not the same as in the game: ${real} ${now.value} ${JSON.stringify(p)}`) }
  n++
  for (const [name, change] of Object.entries(KITS)) {
    const k = { ...BASE, ...change }, b = best(p, k), s = st[name]
    s.sum += b.value
    if (again(p, k, now.answer) === b.value) s.old++
    ROLES.forEach((r, i) => { if (b.answer.includes(r)) s.used[i]++; if (best(p, k, ROLES.filter((x) => x !== r)).value > b.value) s.need[i]++ })
  }
}
console.log(JSON.stringify({ n, st }))
