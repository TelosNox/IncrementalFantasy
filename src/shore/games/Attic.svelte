<script lang="ts">
  // A rotten floor under a very old roof. Claude walks, and what is behind him falls down.
  import { onDestroy } from 'svelte'
  import Backdrop from '../../grid/Backdrop.svelte'
  import { art } from '../../journey/draw'
  import Frame from '../../squelch/Frame.svelte'
  import { floorOf, goTo, is, startAttic, ways, type Attic, type Climb } from '../attic'
  import { RULE, habit } from '../boards'
  import Goals from '../../squelch/Goals.svelte'
  import type { Hours } from '../../squelch/puzzles'
  import type { HeroId } from '../puzzles'
  import { underTheRoof } from '../stages'

  let { p, crew, most, done, hours }: { p: Attic; crew: HeroId[]; most: number; done: (value: number) => void; hours?: Hours[] } = $props()
  /** Somebody has opened another board in the meantime. */
  let gone = false
  onDestroy(() => (gone = true))
  const [SX, SY, SIDE, TOP] = [70, 60, 76, 52]
  const f = $derived(floorOf(p))
  const [W, H] = $derived([p.map[0].length * SX + 2 * SIDE, p.map.length * SY + TOP + 12])
  const spot = (i: number) => ({ x: SIDE + (i % f.w) * SX, y: TOP + Math.floor(i / f.w) * SY })
  const mid = (i: number) => ({ x: spot(i).x + SX / 2, y: spot(i).y + SY / 2 })
  const tiles = $derived(f.next.map((_, i) => i).filter((i) => !is(f.holes, i)))
  // svelte-ignore state_referenced_locally
  let past = $state<Climb[]>([startAttic(p)])
  const s = $derived(past.at(-1)!)
  let busy = $state(false)
  let asks = $state<HeroId | null>(null)
  const open = $derived(ways(p, crew, s))
  const stuck = $derived(!open.length)
  const newest = $derived(crew.findLast((id) => habit(p, id)))
  /** What just came up from the floor. */
  const found = $derived(past.length > 1 ? s.sum - past.at(-2)!.sum : 0)

  async function go(to: number) {
    if (busy || !open.includes(to)) return
    busy = true
    past.push(goTo(p, crew, s, to))
    await new Promise((r) => setTimeout(r, 170))
    if (!gone) busy = false
  }
  function back() {
    if (!busy && past.length > 1) past.pop()
  }
  let field: HTMLElement
  function key(e: KeyboardEvent) {
    if (!field.offsetParent) return
    if (e.key === 'Backspace') return back()
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: f.w, ArrowUp: -f.w }[e.key]
    if (!d) return
    e.preventDefault()
    // Never around the edge into the next row.
    if (Math.abs(d) === 1 && Math.floor((s.at + d) / f.w) !== Math.floor(s.at / f.w)) return
    if (open.includes(s.at + d)) return void go(s.at + d)
    // With nothing right there it is a throw.
    if (Math.abs(d) === f.w || Math.floor((s.at + 2 * d) / f.w) === Math.floor(s.at / f.w)) void go(s.at + 2 * d)
  }
  const guard = (i: number): HeroId | null => (crew.includes('barrel') && i === f.barrel ? 'barrel' : crew.includes('cider') && i === f.cider ? 'cider' : null)
  /** Where Cider can throw Claude. The paths show up as soon as somebody stands there or asks. */
  const throws = $derived(crew.includes('cider') && !is(s.gone, f.cider) ? tiles.filter((i) => is(f.far & ~s.gone, i)) : [])
  function arc(to: number): string {
    const [a, b] = [mid(f.cider), mid(to)]
    return a.y === b.y ? `M${a.x} ${a.y - 14}Q${(a.x + b.x) / 2} ${a.y - 66} ${b.x} ${b.y - 16}` : `M${a.x + 14} ${a.y}Q${a.x + 62} ${(a.y + b.y) / 2} ${b.x + 16} ${b.y}`
  }
</script>

<svelte:window onkeydown={key} />
{#snippet thing(kind: number)}
  <svg class="thing" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true">
    {#if kind === 0}<path fill="#d8dfe8" d="M4 1h5v7h3v1h1v3H4z" /><path fill="#d8553f" d="M4 2h5v1H4zM4 4h5v1H4zM11 9h2v3h-2z" />
    {:else if kind === 1}<path fill="#ffd15c" d="M6 0h2v3H6z" /><path fill="#fff3dd" d="M5 3h4v7H5z" /><path fill="#c9b79c" d="M8 3h1v7H8z" /><path fill="#b0803a" d="M2 10h10v1h-1v2H3v-2H2z" />
    {:else if kind === 2}<path fill="#5f9fc4" d="M3 5h7v1h1v6H2V6h1zM11 6h2v1h1v2h-1v1h-2V9h1V7h-1zM0 5h1v1h1v3H1V7H0z" /><path fill="#8cc6e4" d="M3 6h2v4H3z" /><path fill="#3f7494" d="M5 3h3v2H5zM6 2h1v1H6z" />
    {:else if kind === 3}<path fill="#d86aa8" d="M3 1h8v2h1v3H2V3h1z" /><path fill="#f0a0cc" d="M4 1h2v5H4z" /><path fill="#ffe9a8" d="M2 6h10v1H2z" /><path fill="#8a6a44" d="M6 7h2v4H6zM4 11h6v2H4z" />
    {:else}<path fill="#a8692f" d="M1 4h12v8H1z" /><path fill="#c98a45" d="M2 2h10v3H2z" /><path fill="#ffd15c" d="M1 6h12v1H1zM6 5h2v4H6zM1 11h12v1H1z" /><path fill="#6b3f1c" d="M1 4h12v1H1z" />{/if}
  </svg>
{/snippet}
{#snippet hint()}<p>{asks ? habit(p, asks) : s.sum === f.all ? 'That was all of it!' : stuck ? 'No way on from here.' : s.steps || !newest ? '' : habit(p, newest)}</p>{/snippet}
{#snippet board()}
<div class="attic" bind:this={field} style:height="{H}px" style:--x="{SX}px" style:--y="{SY}px">
  <Backdrop width={W} height={H} paint={() => underTheRoof(W, H, SIDE, TOP)} />
  {#each tiles as i (i)}
    {@const at = spot(i)}
    {@const lost = is(s.gone, i)}
    {@const taken = is(s.taken, i)}
    {@const way = open.includes(i)}
    {@const who = guard(i)}
    <i class="hole" style:left="{at.x}px" style:top="{at.y}px"></i>
    <button class="tile" class:lost class:way class:held={who === 'barrel'} class:worn={who === 'barrel' && s.held} class:base={who === 'cider'} class:far={way && s.at === f.cider && is(f.far, i)} style:left="{at.x}px" style:top="{at.y}px" disabled={!way} onclick={() => go(i)}
      onpointerenter={() => (asks = lost ? null : who)} onpointerleave={() => (asks = null)} aria-label="Tile {(i % f.w) + 1}, {Math.floor(i / f.w) + 1}{lost ? ', gone' : taken || !is(f.finds, i) ? ', empty' : ', something on it'}">
      {#if is(f.finds, i) && !taken}{@render thing((i * 7) % 5)}{/if}
      {#if who === 'barrel'}<img src={art('barrel')} alt="Barrel holds it" /><b>{s.held ? 1 : 2}×</b>{:else if who === 'cider'}<img src={art('cider')} alt="Cider throws" />{#each throws as to (to)}<i class="point" style:rotate="{to === i + 2 ? 0 : to === i - 2 ? 180 : to > i ? 90 : -90}deg"></i>{/each}{/if}
    </button>
  {/each}
  {#if s.at === f.cider || asks === 'cider'}
    <svg class="lines" viewBox="0 0 {W} {H}" aria-hidden="true">{#each throws as to (to)}<path d={arc(to)} /><circle cx={mid(to).x + (mid(to).y === mid(f.cider).y ? 0 : 16)} cy={mid(to).y - (mid(to).y === mid(f.cider).y ? 16 : 0)} r="5" />{/each}</svg>
  {/if}
  <span class="who claude" class:stuck={stuck && s.sum < f.all} style:translate="{spot(s.at).x}px {spot(s.at).y}px"><img src={art('claude')} alt="Claude" />{#key s.steps}{#if found}<b>+{found}</b>{/if}{/key}</span>
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={s.sum} unit="of {f.all} finds" {most} {hours} />{/snippet}
{#snippet action()}<button class="go" disabled={!s.sum || busy} onclick={() => done(s.sum)}>Carry it down</button>{/snippet}
<Frame rule={RULE.attic} width={W} {hint} {board} {goals} {action} back={{ go: back, off: busy || past.length < 2 }} moves={s.steps} />

<style>
  .attic { position: relative; }
  .hole, .tile { position: absolute; width: calc(var(--x) - 2px); height: calc(var(--y) - 2px); }
  .hole { background: #050305; border-radius: 3px; box-shadow: inset 0 5px 6px #000; }
  .tile { display: grid; place-items: center; padding: 0; opacity: 1; border: 0; border-radius: 3px; background: linear-gradient(#a5784f 0 2px, #0000 2px), linear-gradient(#0000 calc(100% - 5px), #4a3020 0), repeating-linear-gradient(90deg, #8d633f 0 21px, #6b4629 21px 23px); transition: scale 0.32s ease-in, rotate 0.32s ease-in, opacity 0.32s ease-in; }
  .lost { scale: 0.35; rotate: 24deg; opacity: 0; pointer-events: none; }
  .way { cursor: pointer; box-shadow: inset 0 0 0 3px #86f0acaa; }
  .way:hover { box-shadow: inset 0 0 0 4px var(--life); filter: brightness(1.18); }
  .held { background: linear-gradient(#0000 calc(100% - 7px), #ffd15c 0), repeating-linear-gradient(90deg, #a87a4b 0 21px, #7d5732 21px 23px); }
  .worn { background: linear-gradient(115deg, #0000 48%, #1a0f0a 48% 51%, #0000 51%), linear-gradient(65deg, #0000 40%, #1a0f0a 40% 42%, #0000 42%), repeating-linear-gradient(90deg, #8d633f 0 21px, #6b4629 21px 23px); }
  .thing { position: relative; width: 40px; filter: drop-shadow(0 2px 1px #0008); }
  .tile b { position: absolute; right: 5px; bottom: 6px; min-width: 21px; padding: 0 4px; font-size: 16px; line-height: 20px; text-align: center; color: var(--gold); background: #1c1010e0; border-radius: 6px; }
  .tile > img { position: absolute; left: 3px; bottom: 6px; width: 40px; filter: drop-shadow(0 0 2px #000) drop-shadow(0 0 2px #000); }
  .base { background: linear-gradient(#0000 calc(100% - 7px), #ff8a73 0), repeating-linear-gradient(90deg, #a87a4b 0 21px, #7d5732 21px 23px); }
  .base > img { left: calc(50% - 19px); width: 38px; bottom: 9px; }
  /* One small arrow on the edge for every direction there is. */
  .point { position: absolute; inset: 0; display: block; }
  .point::after { content: ''; position: absolute; left: calc(50% + 21px); top: calc(50% - 7px); border: solid transparent; border-width: 7px 0 7px 9px; border-left-color: #ffb45c; filter: drop-shadow(0 0 2px #000); }
  .far { box-shadow: inset 0 0 0 3px #ffb45c; }
  .far:hover { box-shadow: inset 0 0 0 4px #ffd15c; }
  .lines { position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .lines path { fill: none; stroke: #ffb45c; stroke-width: 4; stroke-dasharray: 3 9; stroke-linecap: round; }
  .lines circle { fill: #ffb45c; }
  .who { position: absolute; left: 0; top: 0; display: grid; place-items: center; width: calc(var(--x) - 2px); height: calc(var(--y) - 2px); transition: translate 0.16s; pointer-events: none; }
  .claude { z-index: 2; }
  .claude img { width: 56px; margin-top: -12px; filter: drop-shadow(0 4px 2px #0009); }
  .claude b { position: absolute; top: -16px; font-size: 21px; color: var(--gold); text-shadow: 0 1px 0 #000, 0 0 5px #000; animation: up 0.8s both; }
  .stuck img { animation: wobble 0.5s 2; }
  @keyframes up { 30% { opacity: 1; } to { opacity: 0; transform: translateY(-18px); } }
  @keyframes wobble { 25% { transform: rotate(-7deg); } 75% { transform: rotate(7deg); } }
  @media (prefers-reduced-motion: reduce) { .tile, .who { transition: none; } .stuck img { animation: none; } }
</style>
