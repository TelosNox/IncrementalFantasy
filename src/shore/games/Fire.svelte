<script lang="ts">
  // The village from above. The houses are what you click, and the fire goes through them.
  import { onDestroy } from 'svelte'
  import Backdrop from '../../grid/Backdrop.svelte'
  import { art } from '../../journey/draw'
  import Frame from '../../squelch/Frame.svelte'
  import { NAMES, RULE, habit } from '../boards'
  import { canSave, isOut, spread, standing, startFire, threatened, village, type Fire, type Night } from '../fire'
  import Goals from '../../squelch/Goals.svelte'
  import type { Hours } from '../../squelch/puzzles'
  import type { HeroId, XY } from '../puzzles'
  import { nibble } from '../stages'

  let { p, crew, most, done, hours }: { p: Fire; crew: HeroId[]; most: number; done: (value: number) => void; hours?: Hours[] } = $props()
  /** Somebody has opened another board in the meantime. */
  let gone = false
  onDestroy(() => (gone = true))
  const [SX, SY, SIDE, TOP] = [74, 63, 54, 58]
  const v = $derived(village(p))
  const [W, H] = $derived([p.map[0].length * SX + 2 * SIDE, p.map.length * SY + TOP + 6])
  const spot = ([x, y]: XY) => ({ left: SIDE + x * SX, top: TOP + y * SY })
  const gaps = $derived(p.map.flatMap((row, y) => [...row].flatMap((c, x): XY[] => (c === '.' ? [[x, y]] : []))))
  // svelte-ignore state_referenced_locally
  let past = $state<Night[]>([startFire(p, crew)])
  const n = $derived(past.at(-1)!)
  const danger = $derived(threatened(p, n))
  const out = $derived(isOut(p, n))
  const left = $derived(standing(p, n))
  /** The house that is being made safe right now. */
  let wet = $state<number | null>(null)
  let said = $state('')
  /** Whoever somebody points at. */
  let asks = $state<HeroId | null>(null)
  const newest = $derived(crew.findLast((id) => habit(p, id)))
  const is = (set: number, i: number) => !!(set & (1 << i))
  const asleep = $derived(crew.includes('vincent') && !(n.safe & v.vincent) && !((n.ash | n.burning) & v.vincent))
  /** Who stands in front of this house. */
  const guard = (i: number) => (['barrel', 'cider'] as const).find((id) => crew.includes(id) && is(v[id], i))
  const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))
  const ROOFS = ['#8f4a3f', '#5d6b8c', '#7a6a3f', '#74507f']

  async function save(i: number) {
    if (wet !== null || out || !canSave(n, i)) return
    wet = i
    said = ''
    const next = spread(p, crew, n, i)
    const won = next.safe & ~n.safe & ~(1 << i)
    await rest(240)
    if (gone) return
    past.push(next)
    said = won ? 'Vin Cent is awake, and the fire around him is out.' : ''
    await rest(180)
    wet = null
  }
  let field: HTMLElement
  function back() {
    if (wet !== null || past.length < 2) return
    past.pop()
    said = ''
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Backspace' && field.offsetParent && back()} />
{#snippet flames(small: boolean)}
  <svg class="flames" class:small viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><g><path fill="#d9482a" d="M4 24v-8h2v-4h2v2h2V6h2V2h2v6h2v4h2v-2h2v6h2v8z" /><path fill="#ff9b3f" d="M7 24v-6h2v-3h2v-4h2v3h2v4h2v6z" /><path fill="#ffe08a" d="M10 24v-4h1v-3h2v3h1v4z" /></g></svg>
{/snippet}
{#snippet hint()}<p>{asks ? habit(p, asks) : said || (out ? 'The fire is out.' : n.round || !newest ? '' : habit(p, newest))}</p>{/snippet}
{#snippet board()}
<div class="village g-pieces" bind:this={field} style:height="{H}px" style:--x="{SX}px" style:--y="{SY}px">
  <Backdrop width={W} height={H} paint={() => nibble(W, TOP)} />
  {#each gaps as [x, y] (`${x},${y}`)}
    {@const at = spot([x, y])}
    <svg class="gap" style:left="{at.left}px" style:top="{at.top}px" viewBox="0 0 36 30" shape-rendering="crispEdges" aria-hidden="true">
      {#if (x * 3 + y) % 3 === 0}<path fill="#7a5a43" d="M10 14h2v14h-2zM24 14h2v14h-2zM12 20h12v2H12z" /><path fill="#5d6b8c" d="M8 6h20v10H8z" /><path fill="#8496b8" d="M8 6h20v2H8zM12 8h2v8h-2z" /><path fill="#3f4a66" d="M10 2h16v4H10z" />
      {:else if (x * 3 + y) % 3 === 1}<path fill="#1f3b30" d="M12 4h12v2h4v4h2v8h-4v2H10v-2H6v-8h2V6h4z" /><path fill="#2c5040" d="M12 6h8v2h-2v4h-6v2H8v-4h4z" /><path fill="#5a4030" d="M16 20h4v8h-4z" />
      {:else}<path fill="#55606b" d="M8 16h20v10H8z" /><path fill="#75828e" d="M8 14h20v4H8z" /><path fill="#1d3a55" d="M12 15h12v2H12z" /><path fill="#6b4a35" d="M8 4h2v11H8zM26 4h2v11h-2zM6 2h24v3H6z" />{/if}
    </svg>
  {/each}
  {#each v.houses as h, i (i)}
    {@const at = spot(h)}
    {@const burnt = is(n.ash, i)}
    {@const burning = is(n.burning, i)}
    {@const safe = is(n.safe, i)}
    {@const his = guard(i)}
    {@const mansion = crew.includes('vincent') && is(v.vincent, i)}
    <button class="house" class:burnt class:burning class:safe={safe || wet === i} class:next={is(danger, i)} class:fell={burnt && !is(past.at(-2)?.ash ?? 0, i)} style:left="{at.left}px" style:top="{at.top}px" disabled={out || !canSave(n, i)} onclick={() => save(i)}
      onpointerenter={() => (asks = his ?? (mansion ? 'vincent' : null))} onpointerleave={() => (asks = null)}
      aria-label="House {h[0] + 1}, {h[1] + 1}{burnt ? ', burnt down' : burning ? ', burning' : safe ? ', safe' : is(danger, i) ? ', burns next' : ''}">
      <svg viewBox="0 0 36 30" shape-rendering="crispEdges" aria-hidden="true">
        {#if burnt}<path fill="#17141c" d="M4 26h28v2H4z" /><path fill="#3b333d" d="M5 20h4v-3h3v6h5v-3h4v4h4v-9h4v5h2v7H5z" /><path fill="#57495a" d="M5 20h4v1H5zM25 15h4v1h-4z" /><path fill="#d9642a" d="M11 25h2v1h-2zM19 24h2v1h-2zM27 25h1v1h-1z" />
        {:else}
          <path fill={mansion ? '#3d3560' : ROOFS[(h[0] * 2 + h[1] * 3) % 4]} d="M16 3h4v2h4v2h4v2h4v2h2v3H2v-3h2V9h4V7h4V5h4z" />
          <path fill="#00000033" d="M2 12h32v2H2z" /><path fill={mansion ? '#6d648f' : '#c4ab8c'} d="M5 14h26v14H5z" /><path fill="#00000022" d="M5 14h26v2H5zM5 26h26v2H5z" />
          <path fill="#4a3226" d="M15 19h6v9h-6z" /><path fill={mansion ? '#2a2342' : '#ffd97a'} d="M8 18h4v4H8zM24 18h4v4h-4z" />
          <path fill="#6a5148" d="M25 2h4v6h-4z" />
        {/if}
      </svg>
      {#if burning}{@render flames(false)}{:else if is(danger, i)}{@render flames(true)}{/if}
      {#if (safe || wet === i) && !burnt}<svg class="bucket" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#9ab" d="M1 4h10v2h-1v5H2V6H1z" /><path fill="#7fd6ff" d="M2 4h8v2H2zM3 1h2v2H3zM7 0h2v3H7z" /></svg>{/if}
      {#if his}<img class="friend" src={art(his)} alt="{NAMES[his]} stands in front of it" />{/if}
      {#if mansion && !burnt}<img class="friend" class:up={!asleep} src={art('vincent')} alt={asleep ? 'Vin Cent sleeps in here' : 'Vin Cent is awake'} />{#if asleep}<em>zZz</em>{/if}{/if}
    </button>
  {/each}
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={left} unit={left === 1 ? 'house' : 'houses'} {most} {hours} />{/snippet}
{#snippet action()}<button class="go" disabled={!out || wet !== null} onclick={() => done(left)}>Count them</button>{/snippet}
<Frame rule={RULE.fire} width={W} {hint} {board} {goals} {action} back={{ go: back, off: wet !== null || past.length < 2 }} moves={past.length > 1 ? n.round : 0} reached={out} />

<style>
  .village { position: relative; }
  .gap { position: absolute; width: var(--x); height: var(--y); padding: 6px 9px; pointer-events: none; }
  .house { position: absolute; width: var(--x); height: var(--y); padding: 0; background: none; border: 0; border-radius: 8px; opacity: 1; }
  .house > svg:first-child { position: absolute; inset: 3px 6px auto; width: calc(100% - 12px); }
  .house:hover:not(:disabled) { background: #86f0ac33; box-shadow: inset 0 0 0 2px var(--life); }
  .burnt { filter: brightness(0.9); }
  .burning > svg:first-child { filter: brightness(0.75) sepia(0.7) saturate(2.4) hue-rotate(-18deg); }
  .safe::before { content: ''; position: absolute; inset: 1px 2px; border: 2px solid #7fd6ff; border-radius: 9px; background: #7fd6ff26; }
  .flames { position: absolute; left: 14%; bottom: 8%; width: 72%; filter: drop-shadow(0 0 7px #ff8a3f); transform-origin: 50% 100%; animation: jump 0.3s; }
  .flames g { transform-origin: 50% 100%; animation: flicker 0.42s infinite alternate; }
  .small { left: 5px; bottom: 5px; width: 21px; filter: drop-shadow(0 0 4px #ff8a3f); }
  .bucket { position: absolute; right: 7px; bottom: 5px; width: 19px; }
  .friend { position: absolute; right: -3px; bottom: 0; width: 38px; filter: drop-shadow(0 0 2px #000) drop-shadow(0 0 2px #000); }
  .friend:not(.up)[src*='vincent'] { opacity: 0.9; }
  .safe .friend + em, em { position: absolute; right: 1px; top: -1px; font-style: normal; font-weight: bold; font-size: 14px; color: #dcd4ff; text-shadow: 0 0 3px #000, 0 0 3px #000; }
  .safe:has(.friend) .bucket { right: auto; left: 6px; }
  @keyframes jump { from { transform: scale(0.2); } }
  @keyframes flicker { to { transform: scale(0.94, 1.1); } }
  @media (prefers-reduced-motion: reduce) { .flames, .flames g { animation: none; } }
</style>
