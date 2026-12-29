<script lang="ts">
  // The big restart, always in the same place, always with a preview of what it brings and what it costs.
  import { HEROES, RING } from './content'
  import * as E from './engine'
  import { spare, times } from './format'
  import Icon from './Icon.svelte'
  import { store } from './store.svelte'

  const g = $derived(store.g)
  const f = $derived(store.flat)
  const open = $derived(E.reunionOpen(g))
  const gain = $derived(E.gainOf(g))
  const ahead = $derived(E.lookAhead(f))
  const after = $derived(E.lookAfter(f))
  const worth = $derived(E.reunionPays(f, ahead, after))
  /** At the end of the road only the time left counts. */
  const goal = (l: E.Look) => (l.stop ? E.placeName(l.steps) : `her, ${spare(l.left / l.budget)} early`)
  const more = $derived(after.steps - ahead.steps)
  const guest = $derived(HEROES[5 + g.reunions]?.name)
  const later = $derived(E.reunited(f))
  const auto = $derived(E.owed(later))
  /** The next milestone. It stays in sight, and it only counts once the reunion is held. */
  const mark = $derived(E.nextMark(f))
  let sure = $state(false)
</script>

<section class="panel" class:worth={open && worth && !g.scene}>
  <h2>Class reunion
    {#if !open}<small class="dim">opens in {E.placeName(E.REUNION_FROM)}</small>
    {:else}<b class="gain">+{gain.all} Déjà vu</b> <small class="dim">{gain.all ? `${gain.steps} new steps, ${gain.levels} new levels` : 'nothing new yet, so it pays nothing'}</small>{/if}
  </h2>
  {#if open && gain.all}
    <ul>
      <li class="next">If you hold it now:</li>
      <li>Obstacles <b>{times(E.dejavuFactor(g, gain.all))}</b> for good</li>
      {#if guest}<li>{guest} joins: one more post</li>{/if}
      <li class="minus">Crates, practice start over</li>
    </ul>
  {/if}
  {#if open && mark && g.scene !== 'reunion'}
    <div class="mark" title="At every milestone of Déjà vu you pick one more station that runs itself. Nothing is spent. {g.auto.length} of {RING.length} do so far.">
      <Icon name="auto" size={16} color="#86f0ac" />
      <span class:up={auto}>{auto ? `Hold it, and ${auto === 1 ? 'one more station runs itself' : `${auto} more stations run themselves`}` : later.dejavu >= mark ? `Next station that runs itself: needs level ${E.TAKE_OVER}` : 'Next station that runs itself'}</span>
      <span class="bar"><i style:width="{Math.min(1, g.dejavu / mark) * 100}%"></i><i class="more" style:width="{Math.max(0, Math.min(1, later.dejavu / mark) - Math.min(1, g.dejavu / mark)) * 100}%"></i><b>{g.dejavu}{gain.all ? ` + ${gain.all}` : ''} of {mark} Déjà vu</b></span>
    </div>
  {/if}
  {#if open}
    <div class="act">
      {#if sure && E.canReunite(g)}
        <button class="go" onclick={() => ((sure = false), store.reunite())}>Yes, start over with +{gain.all}</button>
        <button onclick={() => (sure = false)}>Not yet</button>
      {:else}
        <button class:go={worth} disabled={!E.canReunite(g)} onpointerenter={() => (store.peek = gain.all ? after.steps : null)} onpointerleave={() => (store.peek = null)} onclick={() => ((sure = true), (store.peek = null))}>Hold the reunion</button>
        {#if gain.all}<span>
          {goal(ahead)} ▸ <b class:up={worth || more > 0}>{goal(after)}</b>
          <small class="dim">{worth ? `${more > 0 ? `${more} ${more === 1 ? 'step' : 'steps'} further, ` : ''}worth it now` : 'pays more the further you get first'}</small>
        </span>{/if}
      {/if}
    </div>
  {/if}
</section>

<style>
  section { padding: 7px 12px 9px; display: grid; gap: 4px; }
  .worth { border-color: var(--life); }
  h2 { font-size: 16px; }
  h2 small { font-weight: normal; }
  .gain { margin-left: 8px; font-size: 19px; color: var(--life); }
  ul { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 0 14px; font-size: 14px; }
  li::before { content: '+ '; color: var(--life); font-weight: bold; }
  .next { color: var(--dim); }
  .next::before { content: ''; }
  .minus::before { content: '− '; color: var(--hot); }
  .up { color: var(--life); }
  .mark { display: flex; align-items: center; gap: 6px; font-size: 14px; }
  .bar { position: relative; flex: 1 0 170px; height: 20px; display: flex; margin-left: auto; max-width: 210px; border-radius: 5px; overflow: hidden; background: #120c22; }
  .bar i { background: #3f8f5f; }
  /* What a reunion would add. */
  .bar .more { background: repeating-linear-gradient(120deg, #86f0ac88 0 5px, #3f8f5f55 5px 10px); }
  .bar b { position: absolute; inset: 0; text-align: center; line-height: 20px; font-size: 13px; text-shadow: 0 1px 2px #000; }
  .act { display: flex; align-items: center; gap: 10px; min-height: 36px; line-height: 1.2; }
  .act button { white-space: nowrap; }
  .act small { display: block; }
</style>
