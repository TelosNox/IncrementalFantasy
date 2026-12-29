<script lang="ts" module>
  // The city behind the map, seen from the front: far away it is small and hazy, up here it is large. Nothing in it can be clicked.
  import { noise } from '../journey/draw'

  export const W = 1100
  export const H = 660
  /** How far away something is. The last stop of the train is at the back, the company square in front. */
  export const near = (y: number): number => 0.72 + (0.55 * y) / H

  interface House { x: number; y: number; w: number; h: number; d: number; front: string; top: string; lit: string }
  const mixed = (a: number[], b: number[], t: number, light = 1): string => `rgb(${a.map((v, i) => Math.round((v + (b[i] - v) * t) * light)).join()})`
  const HAZE = [66, 58, 112]
  /** The lower city starts below this line. Claude falls off it once. */
  const edge = (x: number): number => (x < 225 ? 246 : x < 300 ? 246 + (x - 225) * 0.95 : x < 690 ? 317 : x < 750 ? 317 + (x - 690) * 1.15 : 386)
  /** Where the water begins. The harbour lies on it, and the canal ends in it. */
  const shore = (x: number): number => 602 - 28 * Math.max(0, Math.min(1, (x - 230) / 290))
  const SHORE = Array.from({ length: 34 }, (_, i) => `${i * 20} ${(shore(i * 20) + Math.sin(i * 1.3) * 2).toFixed(1)}`)
  /** Places without houses: the flowers, the square, the canal, the tower. */
  const free = (x: number, y: number): boolean =>
    Math.hypot(x - 668, (y - 378) * 1.4) < 58 || Math.hypot((x - 772) * 0.8, (y - 566) * 1.5) < 70 || (y > shore(x) - 5 && x < 668) || (x > 300 && x < 362 && y > 520) || (x > 838 && y > 130) || (y < 118 && y > 84 && x < 90) || (y - edge(x) > -4 && y - edge(x) < 42)

  const HOUSES: House[] = []
  for (let y = 48, row = 0; y < H + 40; y += 17 + 20 * (y / H), row++) {
    const size = near(y)
    for (let x = -20 + noise(row, 5) * 24, i = 0; x < W + 10; i++) {
      const w = (20 + noise(i, row) * 22) * size
      const h = (12 + noise(i, row + 50) ** 2 * 34) * size
      if (!free(x + w / 2, y) && noise(i + 7, row) > 0.07) {
        const low = y > edge(x + w / 2)
        const far = Math.max(0, 0.75 - y / 430)
        const light = 0.8 + noise(i, row + 9) * 0.4
        const step = 6.5 * size
        let lit = ''
        for (let a = 1; a * step + 3 < w - 1; a++) for (let b = 1; b * step + 3 < h; b++) if (noise(i * 31 + a, row * 17 + b) > 0.68) lit += `M${(x + a * step - 1).toFixed(1)} ${(y - h + b * step - 2).toFixed(1)}h${(2.4 * size).toFixed(1)}v${(2.8 * size).toFixed(1)}h-${(2.4 * size).toFixed(1)}z`
        HOUSES.push({ x, y, w, h, d: 8 * size, front: mixed(low ? [47, 35, 56] : [44, 44, 82], HAZE, far, light), top: mixed(low ? [74, 56, 78] : [74, 74, 124], HAZE, far, light), lit })
      }
      x += w + (3 + noise(i, row + 31) * 8) * size
    }
  }
  const EDGE = Array.from({ length: 57 }, (_, i) => `${i * 15.3} ${edge(i * 15.3).toFixed(1)}`)
  /** Floors of the tower with somebody still at work. */
  const OFFICES = Array.from({ length: 21 * 11 }, (_, i) => ({ x: 893 + (i % 11) * 17.6, y: 146 + Math.floor(i / 11) * 22, lit: noise(i, 4) > 0.52, warm: noise(i, 8) > 0.35 }))
</script>

<g aria-hidden="true">
  <defs>
    <linearGradient id="ground" x2="0" y2="1"><stop stop-color="#3a3266" /><stop offset=".45" stop-color="#1f1738" /><stop offset="1" stop-color="#150e26" /></linearGradient>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#17103a" /><stop offset="1" stop-color="#5a4d92" /></linearGradient>
    <linearGradient id="face" x2="0" y2="1"><stop stop-color="#5470ac" /><stop offset="1" stop-color="#33466f" /></linearGradient>
    <linearGradient id="water" x2="0" y2="1"><stop stop-color="#1b4a68" /><stop offset="1" stop-color="#2f7ba4" /></linearGradient>
  </defs>
  <rect width={W} height={H} fill="url(#ground)" />
  <rect width={W} height="34" fill="url(#sky)" />
  {#each Array(60) as _, i (i)}<rect x={i * 19 - 6} y={34 - 5 - noise(i, 70) * 13} width={9 + noise(i, 71) * 9} height="30" fill="#4c4282" />{/each}
  <!-- The last stop, far at the back. -->
  <path d="M0 95h112M0 101h112" stroke="#9a8a6c" stroke-width="2" /><path d="M4 92v12M20 92v12M36 92v12M52 92v12M68 92v12M84 92v12M100 92v12" stroke="#6b5d48" stroke-width="3" />

  {#each HOUSES.filter((q) => q.y <= edge(q.x + q.w / 2)) as q (q)}{@render house(q)}{/each}
  <!-- The upper city ends here. -->
  <path d="M0 246L{EDGE.join('L')}V{edge(860) + 24}L{[...EDGE].reverse().map((p) => { const [x, y] = p.split(' ').map(Number); return `${x} ${y + 24}` }).join('L')}z" fill="#56608c" />
  <path d="M{EDGE.join('L')}" stroke="#98a4d4" stroke-width="3" fill="none" />
  {#each EDGE.filter((_, i) => i % 3 === 1) as p (p)}{@const [x, y] = p.split(' ').map(Number)}<path d="M{x} {y + 5}v32" stroke="#39416a" stroke-width="6" />{/each}
  <path d="M0 {246 + 25}L{EDGE.map((p) => { const [x, y] = p.split(' ').map(Number); return `${x} ${y + 25}` }).join('L')}" stroke="#0d0819" stroke-width="7" opacity=".45" fill="none" />

  <ellipse cx="668" cy="380" rx="54" ry="36" fill="#3f683a" />{#each Array(26) as _, i (i)}<circle cx={628 + noise(i) * 80} cy={356 + noise(i, 2) * 48} r="2.600" fill={i % 2 ? '#ffb4d0' : '#ffe08a'} />{/each}
  <ellipse cx="772" cy="570" rx="82" ry="40" fill="#3d3a58" /><ellipse cx="772" cy="570" rx="62" ry="29" fill="none" stroke="#5a5680" stroke-width="2" />
  {#each HOUSES.filter((q) => q.y > edge(q.x + q.w / 2) && q.y < 585) as q (q)}{@render house(q)}{/each}
  <!-- The canal comes out of a pipe and runs down to the water. -->
  <path d="M304 526h52l14 {H - 560}h-80z" fill="#3b3557" /><path d="M314 540h32l10 60h-52z" fill="url(#water)" /><path d="M322 552l-6 40M338 552l6 40" stroke="#8fd0f0" stroke-width="2" opacity=".5" />
  <path d="M{SHORE.join('L')}Q676 600 664 {H}H0z" fill="url(#water)" /><path d="M{SHORE.join('L')}" stroke="#7d719f" stroke-width="4" fill="none" />
  <path d="M10 634q60-10 120-2t150-4 150 0M380 612q60-10 110-2M590 640q30-8 60-2" stroke="#8fd0f0" stroke-width="2" fill="none" opacity=".45" />
  <!-- The harbour: a pier with a crane. -->
  <path d="M52 612v34M88 612v40M132 612v40M168 612v34" stroke="#5c4030" stroke-width="6" /><path d="M36 600h150v13H36z" fill="#9a6c48" /><path d="M36 600h150v4H36z" fill="#c98b5a" />
  <path d="M54 600V548M54 552h52M54 566l22-14" stroke="#c9a050" stroke-width="5" fill="none" />
  {#each HOUSES.filter((q) => q.y >= 585) as q (q)}{@render house(q)}{/each}

  <!-- The company. Whatever happens in there is drawn on the floor where it happens. -->
  <path d="M884 116L850 134V630L884 648z" fill="#25345a" /><path d="M884 116h204v532H884z" fill="url(#face)" />
  {#each Array(23) as _, i (i)}<path d="M884 {138 + i * 22}h204M850 {155 + i * 21.4}l34-{18 - i * 1.6}" stroke="#22305a" stroke-width="2.500" />{/each}
  {#each OFFICES as o (o)}<rect x={o.x} y={o.y} width="10" height="9" fill={o.lit ? (o.warm ? '#ffe0a0' : '#a9d4ff') : '#263760'} opacity={o.lit ? 0.6 : 0.9} />{/each}
  <path d="M884 446h204v44H884z" fill="#1d5a48" /><path d="M884 446h204M884 490h204" stroke="#79e8b4" stroke-width="2" opacity=".7" />
  <path d="M884 248h204v42H884z" fill="#1c4a3a" /><path d="M900 256h172v26H900z" fill="#5fdc98" opacity=".35" />
  <path d="M884 182h204v44H884z" fill="#4b3a2c" /><path d="M898 188h176v32H898z" fill="#ffc97a" opacity=".32" />
  <path d="M1016 300h28v340h-28z" fill="#1b2747" /><path d="M1016 300h28v146h-28z" fill="#a8792f" opacity=".55" />
  <path d="M884 578h66v70h-66z" fill="#17213e" /><path d="M890 584h54v64h-54z" fill="#ffe6a3" opacity=".35" />
  <path d="M880 122v64M892 122v64" stroke="#c9d3e2" stroke-width="2" />
  <path d="M844 134L884 108H1096V122H884L844 146z" fill="#6f8ccc" /><path d="M884 108H1096V114H884L844 140v-6z" fill="#9db6ec" />
  <text x="986" y="160" class="sign">MEGACORP</text>
  <path d="M1072 108V42" stroke="#9db6ec" stroke-width="4" /><circle cx="1072" cy="40" r="5" class="lamp" />
</g>

{#snippet house(q: House)}
  <rect x={q.x} y={q.y - q.h - q.d} width={q.w} height={q.d + 1} fill={q.top} /><rect x={q.x} y={q.y - q.h} width={q.w} height={q.h} fill={q.front} />{#if q.lit}<path d={q.lit} fill="#ffd98a" opacity=".4" />{/if}
{/snippet}

<style>
  .sign { font-size: 22px; font-weight: bold; letter-spacing: 5px; text-anchor: middle; fill: #ffe6a3; }
  .lamp { fill: #ff5d4a; animation: blink 2.4s infinite; }
  @keyframes blink { 50% { opacity: 0.25; } }
  @media (prefers-reduced-motion: reduce) { .lamp { animation: none; } }
</style>
