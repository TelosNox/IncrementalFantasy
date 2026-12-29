<script lang="ts">
  // The six stations as the ring they are: clockwise, with the goods on their way in between.
  import { KIND_INFO, RING, STATIONS, hero, type StationId } from './content'
  import { art } from './draw'
  import * as E from './engine'
  import { num, times } from './format'
  import Goods from './Goods.svelte'
  import Icon from './Icon.svelte'
  import { store } from './store.svelte'

  const g = $derived(store.g)
  /** Column and row of every tile, and of the arrow behind it. */
  const SPOT: Record<StationId, [number, number]> = { raid: [1, 1], forge: [3, 1], fort: [5, 1], ranch: [5, 3], bar: [3, 3], stage: [1, 3] }
  const ARROW: Record<StationId, [number, number, string]> = { raid: [2, 1, '▸'], forge: [4, 1, '▸'], fort: [5, 2, '▾'], ranch: [4, 3, '◂'], bar: [2, 3, '◂'], stage: [1, 2, '▴'] }
  const goal = (s: StationId) => E.placeName(STATIONS[s].opens)
</script>

<div class="ring">
  {#each RING as s (s)}
    {@const d = E.deskOf(g, s)}
    {@const price = E.priceOf(g, s)}
    {@const who = g.posts[s]}
    {@const auto = g.auto.includes(s)}
    {@const helps = STATIONS[s].helps}
    {@const mine = E.yours(g, s)}
    {@const short = store.past.find(([q]) => q === s)?.[1]}
    <button class="tile" class:on={store.open === s} class:wants={d === 'ready' && mine && store.open !== s} class:locked={d === 'locked'} disabled={d === 'locked'} style:grid-area="{SPOT[s][1]} / {SPOT[s][0]}" style:--c={STATIONS[s].color} onclick={() => store.show(s)}>
      <b><Icon name={s} size={17} color={d === 'locked' ? '#8d7fb0' : undefined} /> {STATIONS[s].name}{#if d !== 'locked'}<em class:back={d === 'known' || d === 'steady'} title={d === 'known' ? `Known up to level ${g.ever[s]}, comes back by itself` : d === 'steady' ? `Your last answer is good up to level ${g.levels[s] + g.steady[s]}` : undefined}>{d === 'known' ? `${g.levels[s]} / ${g.ever[s]}` : d === 'steady' && g.steady[s] ? `${g.levels[s]} ▸ ${g.levels[s] + g.steady[s]}` : g.levels[s] || 'new'}</em>{/if}</b>
      {#if d === 'locked'}
        <small>opens in {goal(s)}</small>
        {#if g.supplies[s]}<small>{num(g.supplies[s])} <Icon name="crate" size={13} color="#8d7fb0" /> waiting</small>{/if}
      {:else}
        <small class="effect" class:near={short && store.past[0][0] === s} title={short ? `${short} more ${short === 1 ? 'level' : 'levels'} here, and nothing else, get you past the next wall` : store.wall ? 'More levels here alone do not get you past the next wall' : undefined}><Icon name={helps} size={14} /> {helps === 'time' ? 'Meteor' : KIND_INFO[helps].name}{#if short}: <b>{short} short</b>{/if}</small>
        {#key store.bumps[s]}
          <span class="crates" class:full={d === 'ready'}><i style:width="{Math.min(100, (g.supplies[s] / price) * 100)}%"></i><span>{d === 'away' ? `back in ${g.errand!.runs}` : `${num(g.supplies[s])} / ${num(price)}`}</span></span>
        {/key}
        {#if who || auto}<span class="helper">
          {#if auto}<i title={mine ? `Waits: level ${g.levels[s] + 1} is up to you` : 'Runs itself'}>{#if mine}<b>!</b>{:else}<Icon name="auto" size={17} color="#86f0ac" />{/if}</i>{/if}
          {#if who}<img src={art(who)} alt={hero(who).name} title="{hero(who).name} has a post here: ÷{E.POST}" />{/if}
        </span>{/if}
      {/if}
    </button>
    {#if E.isOpen(g, s) || E.isOpen(g, E.customer(s))}
      {@const to = E.customer(s)}
      <span class="arrow" class:lit={g.goods[to] > 0} style:grid-area="{ARROW[s][1]} / {ARROW[s][0]}" title="{STATIONS[s].goods} for the {STATIONS[to].name}: half price for one round each">
        <Goods from={s} size={18} />{#if g.goods[to]}<b>{g.goods[to]}</b>{/if}{ARROW[s][2]}
        {#each store.flights.filter((x) => x.from === s) as fl (fl.id)}<i class="fly {['raid', 'forge'].includes(s) ? 'right' : s === 'fort' ? 'down' : s === 'stage' ? 'up' : 'left'}"><Goods from={s} size={34} /></i>{/each}
      </span>
    {/if}
  {/each}
</div>

<style>
  .effect b { color: var(--gold); }
  .near b { color: var(--life); }
  .ring { display: grid; grid-template-columns: minmax(0, 1fr) 34px minmax(0, 1fr) 34px minmax(0, 1fr); grid-template-rows: auto 24px auto; align-items: center; }
  .tile { position: relative; display: grid; gap: 2px; text-align: left; padding: 5px 8px 7px; min-height: 78px; align-content: start; border-top: 5px solid var(--c); line-height: 1.25; }
  .tile b { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 22px; }
  .tile b:has(.back) { padding-right: 50px; }
  .tile em { position: absolute; right: 7px; top: 3px; font-style: normal; font-size: 19px; color: var(--c); }
  .tile .back { font-size: 15px; top: 5px; }
  .locked { border-color: #3b2f55; opacity: 0.8; }
  .locked small { color: var(--dim); white-space: normal; }
  .effect { white-space: nowrap; }
  .crates { position: relative; height: 19px; border-radius: 5px; background: #120d1a; overflow: hidden; animation: bump 0.5s; }
  .crates > i { display: block; height: 100%; background: #7a5cc4; }
  .crates.full > i { background: #3f9a68; }
  .crates > span { position: absolute; inset: 0; display: grid; place-items: center; font-size: 13px; font-weight: bold; text-shadow: 0 1px 2px #000; }
  @keyframes bump { 30% { filter: brightness(1.9); } }
  .helper { position: absolute; right: 4px; bottom: 24px; display: flex; align-items: center; gap: 3px; }
  .helper img { display: block; height: 26px; }
  .helper b { padding: 0; font-size: 20px; color: var(--gold); text-shadow: 0 0 3px #000, 0 0 3px #000; }
  @media (max-width: 1150px) { .helper { display: none; } .tile { padding: 5px 5px 7px; } }
  .arrow { position: relative; display: flex; align-items: center; justify-content: center; gap: 1px; font-size: 13px; color: var(--dim); opacity: 0.65; }
  .arrow b { font-size: 13px; }
  .lit { color: var(--life); opacity: 1; }
  .fly { position: absolute; z-index: 5; pointer-events: none; animation: fly 1.05s ease-in-out forwards; }
  .right { --x: 110px; } .left { --x: -110px; } .down { --y: 70px; } .up { --y: -70px; }
  @keyframes fly { 0% { transform: translate(calc(var(--x, 0px) * -0.7), calc(var(--y, 0px) * -0.7)) scale(0.6); opacity: 0; } 20% { opacity: 1; } 80% { opacity: 1; } 100% { transform: translate(var(--x, 0), var(--y, 0)) scale(0.8); opacity: 0; } }
</style>
