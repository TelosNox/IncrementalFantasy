// Bosses with four fixed fighters. What do the others change if they have no button, but help from the side?
// Run from the project folder: node docs/spec/assets/sim/kapitel3/boss_four.mjs [seed] [seconds]
import { runnerImport } from 'vite'
import { random } from './random.mjs'
const { module: G } = await runnerImport('./src/grid/puzzles.ts')
const { module: C } = await runnerImport('./src/grid/content.ts')
const FOUR = ['claude', 'barrel', 'tofa', 'airis']
/** Everybody at the side. before: what is different when a round begins. more: what is added to the damage of that round. */
const SIDES = {
  nobody: {},
  'swing +1': { more: (f, id, dealt) => (id === 'claude' ? dealt / 4 : 0) },
  'swing +2': { more: (f, id, dealt) => (id === 'claude' ? dealt / 2 : 0) },
  'foe has 4 less health': { less: 4 },
  'Red Herring: every 4th round it looks away': { before: (f) => (f.round % 4 === 3 ? { ...f, turned: true } : f) },
  'Red Herring, every 5th round': { before: (f) => (f.round % 5 === 4 ? { ...f, turned: true } : f) },
  'Red Herring, once in round 4': { before: (f) => (f.round === 3 ? { ...f, turned: true } : f) },
  'Red Herring, once in round 5': { before: (f) => (f.round === 4 ? { ...f, turned: true } : f) },
  'Wi-Fi: steals its 3rd move': { before: (f) => (f.round === 2 && !f.stolen ? { ...f, stolen: 1 } : f) },
  'Vin Cent: +1 per round without a swing, up to 4': { more: (f, id, dealt) => (id === 'claude' && dealt ? Math.min(4, f.rest ?? 0) * (dealt / 4) : 0), rests: true },
  'Cider: a rocket for 6 lands in round 5': { more: (f, id, dealt, move) => (f.round === 4 ? (move === 'front' || move === 'heap' ? 0 : move === 'back' || move === 'asleep' ? 12 : 6) : 0) },
}
function round(p, f0, id, side) {
  const f = side.before ? side.before(f0) : f0
  const plain = G.act(p, { ...f, hp: 999 }, id)
  const more = side.more ? side.more(f, id, 999 - plain.hp, G.moveNow(p, f)) : 0
  const next = G.act(p, { ...f, hp: f.hp - more }, id)
  return side.rests ? { ...next, rest: id === 'claude' ? 0 : (f.rest ?? 0) + 1 } : next
}
const begin = (p, side) => ({ ...G.startFight(p), hp: p.hp - (side.less ?? 0) })
function best(p, crew, side) {
  let top = { value: 99, answer: [] }, states = new Map([['', { f: begin(p, side), answer: [] }]])
  for (let r = 0; r < p.limit && r < top.value; r++) {
    const next = new Map()
    for (const { f, answer } of states.values()) for (const id of crew) {
      if (!G.canAct(f, id)) continue
      const q = round(p, f, id, side), all = [...answer, id]
      if (q.hp <= 0) { if (G.fightTime(q) < top.value) top = { value: G.fightTime(q), answer: all }; continue }
      const key = JSON.stringify([q.hp, q.ready, q.stunned, q.turned, q.stolen, q.heap, q.dozes, q.fuse, q.rest, Object.entries(q.asleep).filter(([, u]) => u > q.round)])
      const had = next.get(key)
      if (!had || had.f.hits > q.hits) next.set(key, { f: q, answer: all })
    }
    states = next
  }
  return top
}
/** The answer from before, moves that are not possible any more left out. */
function again(p, answer, side) {
  let f = begin(p, side)
  for (const id of answer) if (f.hp > 0 && G.canAct(f, id)) f = round(p, f, id, side)
  return f.hp > 0 ? 99 : G.fightTime(f)
}
const [seed, secs] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 30)]
if (seed === 1) {
  const bosses = ['vaultron', 'bridge', 'roof', 'bale', 'funkus', 'kaboom'].map((id) => C.node(id).puzzle)
  const six = [...FOUR, 'herring', 'wifi']
  for (const p of bosses) {
    const t = (crew, opener = false) => { const b = G.bestOf(p, { crew, marbles: [], opener }); return `${b.value} (${G.starsFor(p, b.value)}★)` }
    console.log(p.name.padEnd(18), 'goals', p.goals.join('/'), '| four', t(FOUR), 'with opener', t(FOUR, true), '| + herring', t([...FOUR, 'herring']), t([...FOUR, 'herring'], true), '| + wifi', t([...FOUR, 'wifi']), '| six', t(six), '| four without claude/barrel/tofa/airis:', FOUR.map((id) => t(FOUR.filter((x) => x !== id))).join(' '))
    const four = best(p, FOUR, {})
    for (const [name, side] of Object.entries(SIDES)) { const b = best(p, FOUR, side); console.log('     ', name.padEnd(50), b.value, `${G.starsFor(p, b.value)}★`, 'old answer:', again(p, four.answer, side), ' ', b.answer.map((x) => x[0]).join('')) }
  }
  // Round in circles, as in the tests: does that bring three stars? And from where on would it not?
  const circles = FOUR.flatMap((x) => [[x], ...FOUR.flatMap((y) => [[x, y], ...FOUR.map((z) => [x, y, z])])])
  for (const name of Object.keys(SIDES).filter((k) => k === 'nobody' || k.startsWith('Red'))) for (const p of bosses) {
    const runs = circles.map((c) => {
      let f = begin(p, SIDES[name])
      for (let i = 0; f.hp > 0 && f.round < p.limit; i++) { const id = c[i % c.length]; if (!G.canAct(f, id)) return { c, v: 99 }; f = round(p, f, id, SIDES[name]) }
      return { c, v: f.hp > 0 ? 99 : G.fightTime(f) }
    }).sort((x, y) => x.v - y.v)
    console.log('circles', name.slice(0, 28).padEnd(28), p.name.padEnd(18), 'best plan', best(p, FOUR, SIDES[name]).value, '| best circle', runs[0].v, runs[0].c.join(' '), '| 3 stars at', p.goals[2])
  }
}
const rnd = random(seed), pick = (l) => l[Math.floor(rnd() * l.length)], until = Date.now() + secs * 1000
const st = Object.fromEntries(Object.keys(SIDES).map((k) => [k, { better: 0, old: 0, gain: 0 }]))
let n = 0
while (Date.now() < until) {
  const moves = Array.from({ length: 4 + Math.floor(rnd() * 3) }, () => pick(['slam', 'slam', 'front', 'front', 'spikes', 'spikes', 'open', 'yawn']))
  const p = { type: 'boss', name: '', art: '', hp: 20 + Math.floor(rnd() * 14), moves, goals: [0, 0, 0], limit: 16 }
  const four = best(p, FOUR, {})
  if (four.value > 14) continue
  n++
  for (const [k, side] of Object.entries(SIDES)) { const b = best(p, FOUR, side); st[k].gain += four.value - b.value; if (b.value < four.value) { st[k].better++; if (again(p, four.answer, side) === b.value) st[k].old++ } }
}
console.log(JSON.stringify({ n, st }))
