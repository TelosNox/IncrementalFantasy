// What does every friend who joins bring to every board of the whole game? Nothing is changed, it only counts.
// new: the best answer from before is not the best any more, so there is something to think about. late: that only happens once three stars are possible anyway.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/one_helper.mjs
import { runnerImport } from 'vite'
const load = async (f) => (await runnerImport(`./src/${f}.ts`)).module
const [C, P, B, F, A, L, D, Q] = await Promise.all(['grid/content', 'grid/puzzles', 'shore/boards', 'shore/fire', 'shore/attic', 'shore/claw', 'shore/duel', 'shore/square'].map(load))
const { starsFor } = await load('shore/puzzles')
const MARBLES = { 1: Object.keys(P.MARBLES).filter((m) => m !== 'twin'), 2: Object.keys(P.MARBLES) }
/** Who is there the first time, and who joins later, in this order. */
const JOIN = { 1: ['claude', 'barrel', 'tofa', 'airis', 'herring'], 2: ['claude', 'tofa', 'airis', 'barrel', 'wifi', 'herring'] }
const FIRST = { reactor1: 2, vaultron: 2, bar1: 2, reactor2: 3, bridge: 3, bar2: 4, reactor3: 5, roof: 5, pond: 3, life: 3, farm: 3, bale: 3, worm: 4, toll: 4, funkus: 4, edge: 4, wood: 4, mess: 5, kaboom: 6 }
const say = (name, first, rows) => {
  let was3 = false
  const line = rows.map(({ who, value, stars, fresh }, i) => { const late = was3; was3 ||= stars === 3; return i ? `+${who} ${value} ${'★'.repeat(stars)}${fresh ? (late ? ' (new, late)' : ' NEW') : ' (nothing new)'}` : `${value} ${'★'.repeat(stars)}` })
  console.log(name.padEnd(24), `${first}:`, line.join('  '))
  rows.forEach((r, i) => { if (i) { const k = `${r.kind}|${r.who}`; const t = (sum[k] ??= { new: 0, late: 0, none: 0 }); const before = rows.slice(0, i).some((x) => x.stars === 3); t[!r.fresh ? 'none' : before ? 'late' : 'new']++ } })
}
const sum = {}
for (const ch of [1, 2]) for (const id of C.CHAPTERS[ch].all) {
  const p = C.node(id).puzzle
  if (!p || p.type === 'forge') continue
  const from = FIRST[id] ?? 3, rows = []
  let old = null
  for (let n = from; n <= JOIN[ch].length; n++) {
    const party = { crew: JOIN[ch].slice(0, n), marbles: MARBLES[ch] }, b = P.bestOf(p, party)
    let again = null
    if (old) { try { again = p.type === 'reactor' ? P.valueOf(p, party, [...old, -1]) : P.valueOf(p, party, old) } catch { again = null } }
    const less = p.type === 'boss' || p.type === 'worm' || p.type === 'lure', worse = again === null || !Number.isFinite(again) || (less ? again > b.value : again < b.value)
    rows.push({ who: JOIN[ch][n - 1], kind: p.type, value: b.value, stars: P.starsFor(p, b.value), fresh: rows.length > 0 && worse && b.value !== rows.at(-1).value })
    old = b.answer
  }
  say(`${ch} ${p.type} ${id}`, from, rows)
}
for (const b of B.BOARDS) {
  const p = b.puzzle, rows = []
  for (const n of B.CREWS.filter((k) => k >= b.crew)) rows.push({ who: B.crewOf(n).at(-1), kind: p.type, value: b.best[n], stars: starsFor(p, b.best[n]), fresh: rows.length > 0 && (p.type === 'claw' ? JSON.stringify(L.bestClaw(p, B.crewOf(n)).grabs) !== JSON.stringify(L.bestClaw(p, B.crewOf(n - 1)).grabs) : b.best[n] !== rows.at(-1).value) })
  say(`3 ${p.type} ${b.id}`, b.crew, rows)
}
console.log()
for (const [k, t] of Object.entries(sum).sort()) console.log(k.padEnd(20), `new ${t.new}, only after three stars ${t.late}, nothing new ${t.none}`)
