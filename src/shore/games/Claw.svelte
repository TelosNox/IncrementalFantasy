<script lang="ts">
  // A glass box full of plush. The piles are what you click, and in front of it stands everybody who wishes for something.
  import { onDestroy } from 'svelte'
  import Backdrop from '../../grid/Backdrop.svelte'
  import { art } from '../../journey/draw'
  import Frame from '../../squelch/Frame.svelte'
  import { NAMES, PLUSH, RULE } from '../boards'
  import { WISHES, canGrab, coinsOf, pilesOf, share, taken, type Claw } from '../claw'
  import Goals from '../../squelch/Goals.svelte'
  import type { Hours } from '../../squelch/puzzles'
  import type { HeroId } from '../puzzles'
  import { saucer } from '../stages'

  let { p, crew, most, done, hours }: { p: Claw; crew: HeroId[]; most: number; done: (value: number) => void; hours?: Hours[] } = $props()
  /** Somebody has opened another board in the meantime. */
  let gone = false
  onDestroy(() => (gone = true))
  const [W, H, COL, LEFT, FLOOR, PLUSHY] = [620, 416, 96, 70, 284, 51]
  let grabs = $state<number[]>([])
  const got = $derived(share(p, crew, grabs))
  const value = $derived(got.happy.length)
  const coins = $derived(coinsOf(p, crew, grabs))
  const left = $derived(coins - grabs.length)
  let look = $state<number | null>(null)
  /** Which pile the claw is in. */
  let dips = $state<number | null>(null)
  /** What is left of every pile, from top to bottom. */
  const piles = $derived(pilesOf(p).map((all, i) => all.map((kind, k) => ({ kind, k })).slice(taken(grabs, i))))
  const x = (pile: number) => LEFT + pile * COL + COL / 2
  /** How deep it goes. */
  const deep = $derived(dips === null ? 0 : FLOOR - 74 - piles[dips].length * PLUSHY)

  async function grab(i: number) {
    if (dips !== null || !canGrab(p, crew, grabs, i)) return
    look = dips = i
    await new Promise((r) => setTimeout(r, 260))
    if (gone) return
    grabs.push(i)
    dips = null
  }
  function back() {
    if (dips === null && grabs.length) grabs.pop()
  }
  let field: HTMLElement
</script>

<svelte:window onkeydown={(e) => e.key === 'Backspace' && field.offsetParent && back()} />
{#snippet coin(size: number)}<svg viewBox="0 0 10 10" width={size} shape-rendering="crispEdges" aria-hidden="true"><path fill="#d9a53a" d="M3 0h4v1h2v2h1v4H9v2H7v1H3V9H1V7H0V3h1V1h2z" /><path fill="#ffd97a" d="M3 1h3v1H3zM2 2h1v5H2zM5 3h1v4H5z" /></svg>{/snippet}
{#snippet hint()}<p>{!left ? 'That was the last coin.' : p.tips ? 'Every happy friend throws in a coin.' : ''}</p>{/snippet}
{#snippet board()}
<div class="machine" bind:this={field} style:height="{H}px" style:--col="{COL}px" style:--plush="{PLUSHY}px">
  <Backdrop width={W} height={H} paint={() => saucer(W, 326)} />
  <div class="sign"><b>{p.name}</b></div>
  <div class="glass" style:left="{LEFT - 14}px" style:width="{p.piles.length * COL + 28}px" style:height="{FLOOR - 32}px"></div>
  <span class="claw" style:left="{x(look ?? Math.floor(p.piles.length / 2))}px" style:--deep="{deep}px"><i></i><svg viewBox="0 0 22 16" width="48" shape-rendering="crispEdges" aria-hidden="true"><path fill="#c5ccd8" d="M7 0h8v4h3v2h2v6h-2v2h-2v-2h2V7h-3V6H7v1H4v5h2v2H4v-2H2V6h2V4h3z" /><path fill="#8a94a6" d="M10 4h2v8h-2z" /></svg></span>
  <div class="piles g-pieces" style:left="{LEFT}px" style:height="{FLOOR - 40}px">
    {#each piles as pile, i (i)}
      <button class="pile" disabled={!canGrab(p, crew, grabs, i)} onclick={() => grab(i)} onpointerenter={() => (look = i)} onpointerleave={() => dips === null && (look = null)} onfocus={() => (look = i)} onblur={() => (look = null)}
        aria-label="Pile {i + 1}: {pile.length ? `on top is a ${PLUSH[pile[0].kind].name}` : 'empty'}">
        {#each pile as { kind, k }, j (k)}<span class="plush" class:next={!j}><img src={art(PLUSH[kind].art)} alt={PLUSH[kind].name} /></span>{/each}
      </button>
    {/each}
  </div>
  <div class="base" style:left="{LEFT - 22}px" style:width="{p.piles.length * COL + 44}px" style:top="{FLOOR - 1}px">
    <span class="coins g-time" role="img" aria-label="{left} of {coins} coins left">{#each Array(coins) as _, i (i)}<i class:spent={i >= left} class:tip={i >= p.coins}>{@render coin(21)}</i>{/each}</span>
    <span class="rest" title="Nobody wishes for these">{#each got.rest as kind, i (i)}<img src={art(PLUSH[kind].art)} alt={PLUSH[kind].name} />{/each}</span>
  </div>
  <div class="friends g-asks">
    {#each crew as id (id)}
      {@const happy = got.happy.includes(id)}
      <div class:happy aria-label="{NAMES[id]} wishes for a {WISHES[id].map((k) => PLUSH[k].name).join(' and a ')}{happy ? ' and has both' : ''}" role="img">
        <span class="wish">{#each WISHES[id] as kind, k (kind)}<i class:has={got.has[id][k]} title={PLUSH[kind].name}><img src={art(PLUSH[kind].art)} alt="" /></i>{/each}</span>
        <img class="who" src={art(id)} alt="" title={NAMES[id]} />
        {#if happy}<b aria-hidden="true">♥</b>{#if p.tips}<u aria-hidden="true">{@render coin(20)}</u>{/if}{/if}
      </div>
    {/each}
  </div>
</div>
{/snippet}
{#snippet goals()}<Goals {p} {value} unit={value === 1 ? 'happy friend' : 'happy friends'} {most} {hours} />{/snippet}
{#snippet action()}<button class="go" disabled={!value || dips !== null} onclick={() => done(value)}>Take them home</button>{/snippet}
<Frame rule={RULE.claw} width={W} {hint} {board} {goals} {action} back={{ go: back, off: dips !== null || !grabs.length }} moves={grabs.length} reached={value > 0} />

<style>
  .machine { position: relative; }
  .machine img { object-fit: contain; }
  .sign { position: absolute; left: 50%; top: 0; translate: -50% 0; z-index: 2; display: grid; place-items: center; min-width: 250px; height: 40px; padding: 0 16px; background: #d83f8c; border: 3px solid #ffd15c; border-radius: 9px; box-shadow: 0 0 16px #ff7ac088; }
  .sign > b { font-size: 20px; letter-spacing: 0.5px; }
  .glass { position: absolute; top: 32px; background: linear-gradient(100deg, #0000 12%, #ffffff12 12% 17%, #0000 17% 21%, #ffffff0d 21% 34%, #0000 34%), #120b28dd; border: 4px solid #a9b4d8; border-bottom: 0; }
  .claw { position: absolute; top: 40px; z-index: 1; translate: -50% 0; display: grid; justify-items: center; transition: left 0.12s; pointer-events: none; }
  .claw i { width: 4px; height: calc(4px + var(--deep)); background: #8a94a6; transition: height 0.2s; }
  .claw svg { display: block; }
  .piles { position: absolute; top: 36px; display: flex; }
  .pile { display: flex; flex-direction: column; justify-content: end; align-items: center; width: var(--col); height: 100%; padding: 0; opacity: 1; background: none; border: 0; border-radius: 0; }
  .pile:hover:not(:disabled) { background: linear-gradient(#0000, #86f0ac2e); }
  .plush { display: grid; place-items: center; width: 66px; height: var(--plush); }
  .plush img { width: 58px; height: 52px; filter: brightness(0.7); transition: filter 0.15s; }
  .next img { filter: drop-shadow(0 0 1px #fff) drop-shadow(0 0 5px #ffffff66); }
  .base { position: absolute; box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; height: 34px; padding: 3px 12px 0; background: linear-gradient(#a9b4d8 0 4px, #6b3fa0 4px 30px, #3d2263 30px); }
  .coins, .rest { display: flex; gap: 4px; border-radius: 6px; }
  .coins i { display: block; height: 21px; }
  .coins .spent { opacity: 0.2; filter: grayscale(1); }
  .tip { animation: got 0.4s; }
  .rest img { width: 24px; height: 22px; filter: grayscale(0.7) brightness(0.75); }
  .friends { position: absolute; left: 10px; right: 10px; top: 322px; display: flex; justify-content: center; gap: 6px; border-radius: 9px; }
  .friends > div { position: relative; display: grid; justify-items: center; gap: 2px; flex: 0 1 112px; }
  .wish { position: relative; display: flex; gap: 3px; padding: 2px 3px; background: #2a1d49; border: 2px solid #cfc3ee; border-radius: 12px; }
  .wish::after { content: ''; position: absolute; left: 50%; bottom: -8px; margin-left: -5px; border: solid transparent; border-width: 7px 5px 0; border-top-color: #cfc3ee; }
  .wish i { display: grid; place-items: center; width: 39px; height: 36px; border-radius: 9px; }
  .wish img { width: 34px; height: 32px; }
  .wish .has { background: #2c8a56; box-shadow: inset 0 0 0 2px var(--life); }
  .has img { animation: got 0.3s; }
  @keyframes got { 0% { scale: 0.3; } 70% { scale: 1.25; } }
  .who { width: 52px; height: 46px; margin-top: 3px; }
  .happy .wish { border-color: var(--life); }
  .happy .wish::after { border-top-color: var(--life); }
  .happy .who { animation: hop 0.5s 2; }
  @keyframes hop { 40% { translate: 0 -10px; } }
  .friends b { position: absolute; right: 12px; bottom: 16px; font-size: 22px; color: #ff7aa8; text-shadow: 0 0 4px #000; }
  .friends u { position: absolute; left: 12px; bottom: 14px; height: 20px; animation: toss 0.6s; }
  @keyframes toss { from { translate: 0 0; } 50% { translate: 0 -34px; } }
  @media (prefers-reduced-motion: reduce) { .claw, .claw i { transition: none; } .has img, .happy .who, .tip, .friends u { animation: none; } }
</style>
