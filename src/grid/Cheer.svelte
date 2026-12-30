<script lang="ts">
  // What somebody just did, in place of the task: the group, the stars and what they bring. A click goes on at once.
  import Painting from '../journey/Painting.svelte'
  import Ball from './Ball.svelte'
  import { node } from './content'
  import { MARBLES } from './puzzles'
  import { cheerScene } from './scenes'
  import { bills, h, store } from './store.svelte'

  const g = $derived(store.g)
  const at = $derived(node(g.run.to ?? g.run.at))
  const r = $derived(g.run.result)
  let [w, tall] = $state([0, 0])
  /** All of it was for nothing. */
  const late = $derived(g.run.phase === 'work' && !!r && r.hours > g.run.h)
</script>

{#if r}
  <button class="cheer" bind:clientWidth={w} bind:clientHeight={tall} onclick={() => store.hurry()} aria-label="{at.name}: {r.stars} of 3 stars. Go on">
    <Painting view={{ left: 0, top: -60, width: 448, height: 316 }} paint={(t) => cheerScene(t, at.id, g.crew, r.stars, tall ? Math.min(448, (316 * w) / tall) : 448)} />
    <span class="won">
      <span class="stars">{#each [1, 2, 3] as i (i)}<svg class:lit={i <= r.stars} style:--i={i} viewBox="0 0 24 24"><path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18l-6.500 3.600 1.300-7.300L1.500 9.200l7.300-1z" /></svg>{/each}</span>
      <span class="gets"><b>{r.hours < 1 ? '' : '−'}{h(r.hours)}</b>{#if r.bills && !late}<b class="gold">{r.bills < 0 ? '−' : '+'}{bills(Math.abs(r.bills))} Bills</b>{/if}</span>
      {#if late}<em class="no">The Meteor is here before that.</em>{/if}
      {#each r.news as n (n)}<em>{n}</em>{/each}
      {#if r.marble}<em class="marble"><Ball id={r.marble} size={34} /> New marble: {MARBLES[r.marble].name}</em>{/if}
    </span>
  </button>
{/if}

<style>
  .cheer { grid-area: large; position: relative; z-index: 2; container: cheer / size; padding: 0; overflow: hidden; border-radius: 9px; background: #120c24; }
  .cheer:hover:not(:disabled) { border-color: var(--line); }
  .cheer :global(canvas) { position: absolute; inset: 0; height: 100%; object-fit: cover; object-position: 50% 100%; }
  .won { position: absolute; inset: 7% 0 auto; display: grid; justify-items: center; gap: 1.6cqh; text-shadow: 0 2px 0 #120c24, 0 0 8px #120c24, 0 0 8px #120c24; }
  .stars { display: flex; align-items: end; gap: 1.5cqw; }
  .stars svg { width: 13cqw; max-height: 24cqh; overflow: visible; fill: #0d081999; stroke: #8d7bb8; stroke-width: 1; stroke-linejoin: round; }
  .stars svg:nth-child(2) { width: 16cqw; max-height: 29cqh; }
  .stars .lit { fill: var(--gold); stroke: #7a5312; filter: drop-shadow(0 0 1.6cqw #ffd15c88); animation: star 0.45s calc(var(--i) * 0.16s - 0.1s) both cubic-bezier(0.3, 1.6, 0.5, 1); }
  .gets { display: flex; gap: 3cqw; font-size: max(22px, 4.4cqw); line-height: 1.1; }
  .gold { color: var(--gold); }
  em { font-style: normal; font-weight: bold; font-size: max(16px, 2.5cqw); line-height: 1.15; color: var(--life); }
  .no { color: #ff8a73; }
  .marble { display: flex; align-items: center; gap: 10px; }
  @keyframes star { from { opacity: 0; transform: scale(2.6) rotate(-40deg); } }
  @media (prefers-reduced-motion: reduce) { .stars .lit { animation: none; } }
</style>
