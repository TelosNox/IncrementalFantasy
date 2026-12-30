<script lang="ts">
  // The group: one level for everybody, and what it carries on this run.
  import Icon from '../journey/Icon.svelte'
  import { art } from '../journey/draw'
  import Pic from './Pic.svelte'
  import { HEROES, ITEMS, aboutOf, type ItemId } from './content'
  import * as E from './engine'
  import { ACTS, SYMBOLS } from './puzzles'
  import { bills, store } from './store.svelte'

  const g = $derived(store.g)
  /** What has hatched from an egg. Everything else that stays is carried around. */
  const BIRD: Partial<Record<ItemId, ItemId>> = { egg1: 'mint', egg2: 'mouthwash' }
  const level = $derived(store.level)
  const less = $derived(Math.round((1 - 1 / E.strength(g)) * 100))
</script>

<div class="group">
  {#key level.n}<div class="level g-level" class:poor={!g.runs && !g.exp} title="Every Bill the group earns counts, spent or not. The level stays when the Meteor falls.">
    <b>Group level <em>{level.n}</em></b>
    <span class="bar"><i style:width="{(level.have / level.need) * 100}%"></i></span>
    <small>{bills(level.have)} of {bills(level.need)} Bills earned. {less ? `Ways take ${less} % less time` : 'Every level makes all ways quicker'}</small>
  </div>{/key}
  <div class="crew">
    {#each g.crew as id (id)}
      <span title="{HEROES[id].name}. {g.chapter < 3 ? `Against bosses: ${ACTS[id as keyof typeof ACTS].name}. ` : ''}At reactors{g.chapter < 3 ? '' : ' and in the Battle Square'}: the symbols below."><img src={art(id)} alt={HEROES[id].name} height="32" /><i>{#each SYMBOLS[id] as k (k)}<Icon name={k} size={14} />{/each}</i></span>
    {/each}
  </div>
  <div class="bag">
    {#if g.suit}<span title={ITEMS.suit.about}><Pic name="suit" size={26} /><small>{ITEMS.suit.name}</small></span>{/if}
    {#each g.eggs.filter((id) => !BIRD[id] || !g.run.items.includes(BIRD[id])) as id (id)}<span title={ITEMS[id].about}><Pic name={BIRD[id] ?? id} size={26} /><small>{BIRD[id] ? 'In the stable' : ITEMS[id].name}</small></span>{/each}
    {#each g.run.items as id, i (i)}<span title={aboutOf(g.chapter, id)}><Pic name={id} size={26} /><small>{id === 'sandwich' ? 'Eaten' : ITEMS[id].name}</small></span>{/each}
  </div>
</div>

<style>
  .group { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 6px 8px; padding: 6px 9px; }
  .level { grid-column: 1 / -1; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 0 12px; line-height: 1.2; animation: up 1.2s; }
  .poor { visibility: hidden; }
  .level small { grid-column: 1 / -1; }
  @keyframes up { 0% { filter: brightness(2.4); } }
  .level b { font-size: 16px; }
  em { font-style: normal; color: var(--gold); font-size: 20px; }
  .bar { height: 10px; background: #0c0818; border-radius: 5px; overflow: hidden; }
  .bar i { display: block; height: 100%; background: var(--gold); transition: width 0.4s; }
  small { font-size: 13px; color: var(--dim); }
  .crew { display: flex; }
  .crew span { display: grid; justify-items: center; gap: 1px; width: 38px; }
  .crew img { max-width: 36px; object-fit: contain; }
  .crew i { display: flex; gap: 4px; height: 14px; }
  .bag { display: flex; flex-wrap: wrap; justify-content: end; align-items: start; gap: 3px 2px; }
  .bag span { display: grid; justify-items: center; width: 48px; line-height: 1.05; text-align: center; }
  .bag small { font-size: 12px; }
</style>
