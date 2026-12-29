<script lang="ts">
  // What the next train takes along: a goal for the trip, three travellers, and what there is to find. Everything keeps its place, whatever opens later.
  import { RING, STATIONS, hero, KIND_INFO, type HeroId } from './content'
  import { art } from './draw'
  import { num } from './format'
  import * as E from './engine'
  import Finds from './Finds.svelte'
  import Icon from './Icon.svelte'
  import { store } from './store.svelte'

  const g = $derived(store.g)
  const f = $derived(store.flat)
  /** Steps a push gets further than anybody has ever been. */
  const fresh = $derived(store.push.steps - g.top)
  const fixed = $derived(Object.keys(g.pins).length)
  /** The crates of the kind of journey you point at, else of the next one. */
  let shown = $state<E.Plan | null>(null)
  const haul = $derived((shown ? store[shown] : store.next).haul)
  const sum = (l: E.Look) => RING.reduce((n, s) => n + l.haul[s], 0)
  const goal = (l: E.Look) => (l.stop ? E.placeName(l.stop.step) : 'her')
  const home = $derived(E.travellers(f).filter((h) => !g.team.includes(h)))
  /** Somebody picked for a swap, from the train or from home. */
  const held = $derived(store.held)

  const peek = (change: Partial<E.Game> | null) => (store.peek = change ? E.look(f, change).steps : null)
  const swapped = (a: HeroId, b: HeroId): HeroId[] => (g.team.includes(a) ? g.team.map((h) => (h === a ? b : h)) : g.team.map((h) => (h === b ? a : h)))
  const canSwap = (a: HeroId | null, b: HeroId) => !!a && a !== b && g.team.includes(a) !== g.team.includes(b)

  function tap(h: HeroId) {
    if (canSwap(held, h)) {
      const [inside, outside] = g.team.includes(h) ? [h, held!] : [held!, h]
      store.swap(outside, inside)
      store.held = null
      peek(null)
    } else store.held = held === h ? null : h
  }
  function look(h: HeroId | null) {
    peek(h && canSwap(held, h) ? { team: swapped(held!, h) } : null)
  }
</script>

{#snippet person(h: HeroId, travels: boolean)}
  <button class="hero" class:on={held === h} class:travels class:target={canSwap(held, h)} title="{hero(h).name} halves {hero(h).skills.map((k) => KIND_INFO[k].name).join(' and ')}" onclick={() => tap(h)} onpointerenter={() => look(h)} onpointerleave={() => look(null)}>
    <img src={art(h)} alt={hero(h).name} />
    <span>{#each hero(h).skills as k (k)}<Icon name={k} size={14} />{/each}</span>
  </button>
{/snippet}

<div class="planner panel">
  <div class="row">
    <small class="label">Next journey</small>
    {#each ['farm', 'push'] as const as plan (plan)}
      {@const l = store[plan]}
      <button class="mode" class:on={g.plan === plan} class:wants={plan === 'push' && g.plan === 'farm' && fresh > 0} title={plan === 'farm' ? 'Takes the routes with the crates that bring the most levels' : 'Gets as far as it can, with every shortcut that saves time'} onclick={() => store.setPlan(plan)} onpointerenter={() => ((shown = plan), (store.peek = l.steps))} onpointerleave={() => ((shown = null), (store.peek = null))}>
        <b><Icon name={plan === 'farm' ? 'crate' : 'far'} size={17} color="#fff" /> {plan === 'farm' ? 'Farm' : 'Push'}</b>
        <span>+{num(sum(l))} crates<small class:more={plan === 'push' && fresh > 0}>{plan === 'push' && fresh > 0 ? `${fresh} new ${fresh === 1 ? 'step' : 'steps'}, ` : ''}to {goal(l)}</small></span>
      </button>
    {/each}
    <span class="haul" title="Crates of this journey by station">{#each RING.filter((s) => E.isOpen(f, s)) as s (s)}<span class:none={!haul[s]}><Icon name={s} size={15} /> {haul[s] ? num(haul[s]) : '–'}</span>{/each}</span>
    {#if fixed}<button class="free" title="Leaves every place to {g.plan === 'farm' ? 'Farm' : 'Push'} again" onclick={() => Object.keys(g.pins).forEach((p) => store.pin(Number(p), null))}>{fixed} fixed ✕</button>{/if}
  </div>
  {#if g.runs > 1}<div class="row">
    <small class="label">{held ? 'Swap with whom?' : 'On the train'}</small>
    {#each g.team as h (h)}{@render person(h, true)}{/each}
    <small class="home">at home</small>
    {#each home as h (h)}{@render person(h, false)}{/each}
    <Finds />
  </div>{/if}
</div>

<style>
  .planner { display: grid; gap: 6px; padding: 7px 10px 8px; border-radius: 0 0 9px 9px; border-top: 0; }
  small { color: var(--dim); line-height: 1.2; }
  .label { width: 78px; }
  .row { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
  .mode { display: grid; grid-template-columns: auto auto; align-items: center; gap: 9px; padding: 3px 11px; min-height: 42px; text-align: left; line-height: 1.15; white-space: nowrap; }
  .mode b { font-size: 17px; }
  .mode span { font-size: 14px; }
  .mode small { display: block; font-size: 13px; }
  .mode .more { color: var(--life); font-weight: bold; }
  .haul { display: grid; grid-template-columns: repeat(3, auto); gap: 1px 10px; margin-left: 5px; font-size: 13px; font-variant-numeric: tabular-nums; }
  .none { opacity: 0.45; }
  .free { margin-left: auto; padding: 2px 8px; font-size: 13px; border-color: var(--gold); }
  .hero { padding: 1px 0 2px; width: 44px; display: grid; justify-items: center; gap: 1px; background: #1a1230; opacity: 0.75; }
  .hero img { height: 30px; max-width: 40px; object-fit: contain; }
  .hero span { display: flex; gap: 4px; }
  .travels { background: #2f4a3d; border-color: #5c9a78; opacity: 1; }
  .target { border-color: var(--life); opacity: 1; }
  @media (max-width: 1450px) { .label { width: 56px; } .mode { padding: 3px 7px; gap: 6px; } .haul { gap: 1px 6px; } }
  .home { margin: 0 2px 0 8px; }
</style>
