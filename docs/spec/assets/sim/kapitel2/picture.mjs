// Draws the sketches for docs/13: the map of chapter 2 and one board of every new puzzle. node picture.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { N, SIDE } from './map2.mjs'
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../../../..')
const png = (name) => `data:image/png;base64,${readFileSync(join(root, 'src/journey/art', name + '.png')).toString('base64')}`
const img = (name, x, y, w, h = w) => `<image href="${png(name)}" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" style="image-rendering:pixelated"/>`
const text = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${String(s).replace(/&/g, '&amp;')}</text>`
const doc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="Trebuchet MS, Verdana, sans-serif" fill="#f3ecff" font-size="11.500"><rect width="${w}" height="${h}" fill="#1b1230"/>${body}</svg>\n`

// --- The map ---
const KIND = { worm: ['#b7e36b', 'Worm'], fort: ['#ff9bc4', 'Fort'], load: ['#ffc861', 'Loading'], boss: ['#ff7f6a', 'Boss'], forge: ['#ffa45c', 'Forge'] }
const SKILL = { terrain: ['▲', '#8fd16a'], guards: ['■', '#6fa8ff'], talk: ['●', '#cf9bff'], errands: ['◆', '#ffc45a'] }
const ART = { bale: 'kindlebale', toll: 'worm', funkus: 'funkus', kaboom: 'shortfuse', fort: 'condo', wall: 'condo', green: 'choco_mint', yellow: 'choco_orange', blue: 'choco_mouthwash', nest: 'egg', reeds: 'egg', door: 'claude' }
const NEED = { green: 'Mint', blue: 'Mouthwash', egg1: 'egg from the ridge', egg2: 'egg from the reeds', ore: 'ore', uniform: 'uniform' }
const WAY = { ridge: '#7fe0a8', shore: '#6cc4ff', road: '#e9c280' }
const lines = [...Object.entries(N).flatMap(([a, n]) => (n.t === 'once' ? [] : n.to.map((b) => [a, b]))), ...Object.entries(SIDE).map(([a, b]) => [b, a, true])]
let map = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3560"/><stop offset=".3" stop-color="#2c3d45"/><stop offset=".72" stop-color="#2b4a3c"/><stop offset="1" stop-color="#28443c"/></linearGradient></defs><rect width="1100" height="660" fill="url(#g)"/>
<path d="M0 190L70 90L130 150L220 50L300 120L390 30L480 110L560 40L640 110L740 30L850 60L960 20L1100 120V0H0z" fill="#4b4675"/><path d="M220 50l22 26l-18 -4l-20 8zM390 30l24 24l-20 -2l-24 6zM740 30l24 16l-24 2l-22 6zM960 20l30 22l-30 -2l-26 8z" fill="#e8e6ff" opacity=".8"/>
<path d="M392 200q80 -36 150 12q26 34 -30 46q-90 14 -126 -14z" fill="#4f6b2e" opacity=".7"/><path d="M650 262q60 40 130 60t40 60q-90 40 -160 -20q-50 -50 -10 -100z" fill="#2d6f8f" opacity=".6"/>
<ellipse cx="850" cy="180" rx="52" ry="58" fill="#1f5a35" opacity=".85"/><path d="M0 660V560Q250 500 520 566T790 520L830 480Q1000 430 1100 380V660z" fill="#1d5a7c"/><path d="M836 400h230v230h-210z" fill="#4a4560" opacity=".85"/>
<g fill="#241a3e"><path d="M0 250h16v-40h12v24h14v-60h12v76h10v90H0z"/></g>`
for (const [a, b, side] of lines) map += `<line x1="${N[a].x}" y1="${N[a].y}" x2="${N[b].x}" y2="${N[b].y}" stroke="${WAY[N[b].w] ?? '#a58fd8'}" stroke-width="${N[b].w ? 4 : 3}" opacity=".75" ${side ? 'stroke-dasharray="5 5"' : ''}/>`
for (const [id, n] of Object.entries(N)) {
  const c = KIND[n.p]?.[0] ?? (n.t === 'once' ? '#d79bff' : WAY[n.w] ?? '#c9bdf0'), r = n.p ? 20 : 14
  map += `<circle cx="${n.x}" cy="${n.y}" r="${r}" fill="#1b1230" stroke="${c}" stroke-width="3"/>`
  if (ART[id]) map += id === 'toll' ? img('worm', n.x, n.y, 17, 34) : img(ART[id], n.x, n.y, r * 1.6)
  else if (n.p) map += text(n.x, n.y + 4, KIND[n.p][1], `text-anchor="middle" font-size="9.500" font-weight="bold" fill="${c}"`)
  else if (n.s) map += text(n.x, n.y + 5, SKILL[n.s][0], `text-anchor="middle" font-size="14" fill="${SKILL[n.s][1]}"`)
  else map += text(n.x, n.y + 5, '◆', 'text-anchor="middle" font-size="14"')
  map += text(n.x, n.y + r + 12, n.n, 'text-anchor="middle" font-weight="bold" stroke="#120b22" stroke-width="3" paint-order="stroke"')
  const note = [n.needs && `needs ${NEED[n.needs]}`, n.c && `−${n.c} Bills`, n.broke && 'all your Bills', n.gives === 'ore' && 'gives ore', n.gives === 'uniform' && 'gives uniform'].filter(Boolean).join(', ')
  if (note) map += text(n.x, n.y + r + 24, note, 'text-anchor="middle" font-size="10" fill="#ffc861" stroke="#120b22" stroke-width="3" paint-order="stroke"')
}
map += `<g transform="translate(16 500)"><rect width="330" height="146" rx="8" fill="#1b1230" opacity=".88"/>${text(12, 20, 'Chapter 2: The Squelchlands (sketch)', 'font-weight="bold" font-size="14"')}
${[['road', 'road: always open, twice as quick with Banana'], ['ridge', 'ridge: only with Mint'], ['shore', 'shore: only with Mouthwash']].map(([w, s], i) => `<line x1="12" y1="${38 + i * 18}" x2="38" y2="${38 + i * 18}" stroke="${WAY[w]}" stroke-width="4"/>${text(46, 42 + i * 18, s)}`).join('')}
${Object.values(KIND).map(([c, s], i) => `<circle cx="${20 + (i % 3) * 100}" cy="${98 + Math.floor(i / 3) * 18}" r="6" fill="none" stroke="${c}" stroke-width="3"/>${text(32 + (i % 3) * 100, 102 + Math.floor(i / 3) * 18, s)}`).join('')}${text(12, 138, '▲ terrain   ■ guards   ● talking   ◆ errands', 'fill="#c9bdf0"')}</g>`
writeFileSync(join(here, '../../kapitel2-karte.svg'), doc(1100, 660, map))

// --- The boards ---
const P = JSON.parse(readFileSync(join(here, 'puzzles.json'), 'utf8'))
const cell = (x, y, s, fill, line = '#4a3d6e') => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${fill}" stroke="${line}"/>`
const head = (x, y, a, b) => text(x, y, a, 'font-weight="bold" font-size="16"') + b.map((s, i) => text(x, y + 19 + i * 15, s, 'fill="#c9bdf0" font-size="12"')).join('')
let out = ''
{ // Worm
  const p = P.worm1, s = 44, X = 20, Y = 84
  out += head(X, 26, 'The worm', ['Every step you take, it takes two: sideways first.', 'Trees stop it. Everybody can help once.'])
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) out += cell(X + x * s, Y + y * s, s, (x + y) % 2 ? '#33502f' : '#385834')
  for (const t of p.trees) { const x = X + (t % p.w) * s + s / 2, y = Y + Math.floor(t / p.w) * s + s / 2; out += `<path d="M${x} ${y - 17}l14 22h-28z" fill="#1f7a45"/><rect x="${x - 3}" y="${y + 5}" width="6" height="11" fill="#6b4a2b"/>` }
  out += img('claude', X + p.start[0] * s + s / 2, Y + p.start[1] * s + s / 2, 38) + img('worm', X + p.hole[0] * s + s / 2, Y + p.hole[1] * s + s / 2, 20, 40)
  out += `<rect x="${X + p.exit[0] * s + 5}" y="${Y + p.exit[1] * s + 5}" width="${s - 10}" height="${s - 10}" fill="none" stroke="#ffc861" stroke-width="3"/>${text(X + p.exit[0] * s + s / 2, Y + p.exit[1] * s + 27, 'out', 'text-anchor="middle" fill="#ffc861" font-weight="bold"')}`
}
{ // Fort
  const p = P.fort1, s = 40, X = 370, Y = 84
  out += head(X, 26, 'Fort Condo', ['Everybody gets a balcony. Every step of the', 'path hurts by what reaches it.'])
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) out += cell(X + x * s, Y + y * s, s, '#2b2146')
  p.path.forEach(([x, y]) => (out += cell(X + x * s, Y + y * s, s, '#8a6a3c', '#b08a52')))
  out += `<path d="M${p.path.map(([x, y]) => `${X + x * s + s / 2} ${Y + y * s + s / 2}`).join('L')}" fill="none" stroke="#ffe2a8" stroke-width="2" stroke-dasharray="4 5"/>`
  p.houses.forEach(([x, y]) => (out += `<rect x="${X + x * s + 5}" y="${Y + y * s + 5}" width="${s - 10}" height="${s - 10}" rx="4" fill="#3d3163" stroke="#ff9bc4" stroke-width="2"/>`))
  ;[['claude', 4], ['tofa', 6]].forEach(([who, i]) => (out += img(who, X + p.houses[i][0] * s + s / 2, Y + p.houses[i][1] * s + s / 2, 32)))
}
{ // Loading
  const p = P.load1, s = 40, X = 20, Y = 416, C = ['#c9764a', '#5b9bd5', '#c7a13c', '#7fb069', '#b277c9', '#d96c86', '#6fc1b8']
  out += head(X, 358, 'Loading', ['This side up: nobody may turn a crate.', 'What fits brings Bills. Beams are in the way.'])
  for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) out += cell(X + x * s, Y + y * s, s, p.beams.some(([a, b]) => a === x && b === y) ? '#120b22' : '#4a3622', '#6b4f33')
  p.beams.forEach(([x, y]) => (out += `<path d="M${X + x * s + 6} ${Y + y * s + 6}l28 28m0 -28l-28 28" stroke="#8a6a3c" stroke-width="5"/>`))
  let ox = X + 5 * s + 16, oy = Y - 6, i = 0
  for (const c of p.crates) { const k = 14, w = (Math.max(...c.cells.map((q) => q[0])) + 1) * k, h = (Math.max(...c.cells.map((q) => q[1])) + 1) * k; if (i && i % 3 === 0) { oy += 66; ox = X + 5 * s + 16 } c.cells.forEach(([x, y]) => (out += cell(ox + x * k, oy + y * k, k, C[i], '#1b1230'))); out += text(ox + w + 4, oy + h / 2 + 4, c.worth, 'fill="#ffc861" font-weight="bold"'); ox += 48; i++ }
}
{ // Light
  const p = P.light1, s = 40, X = 414, Y = 416
  out += head(X, 358, 'Light (chapter 3)', ['One beam, everybody holds a mirror.', 'How many crystals shine?'])
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) out += cell(X + x * s, Y + y * s, s, p.walls.includes(y * 8 + x) ? '#0f0a1c' : '#2b2146')
  const yy = Y + p.row * s + s / 2; out += `<path d="M${X - 18} ${yy}H${X + p.stop * s}" stroke="#fff2a8" stroke-width="4" opacity=".9"/><path d="M${X - 18} ${yy - 9}l14 9l-14 9z" fill="#fff2a8"/>`
  p.crystals.forEach((c) => { const x = X + (c % 8) * s + s / 2, y = Y + Math.floor(c / 8) * s + s / 2, on = Math.floor(c / 8) === p.row && c % 8 < p.stop; out += `<path d="M${x} ${y - 12}l9 12l-9 12l-9 -12z" fill="${on ? '#fff2a8' : '#4f6aa8'}" stroke="#cfe0ff"/>` })
}
writeFileSync(join(here, '../../neue-spiele.svg'), doc(748, 632, out))
